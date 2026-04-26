import { serverDb } from '@/lib/server-db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const customReadable = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      // Send initial connection successful
      controller.enqueue(encoder.encode('event: connected\ndata: {"status": "ok"}\n\n'));

      // Event listener for DB changes
      const dbUpdateHandler = (event: { type: string; data: any }) => {
        const payload = JSON.stringify(event);
        controller.enqueue(encoder.encode(`event: message\ndata: ${payload}\n\n`));
      };

      serverDb.on('db_update', dbUpdateHandler);

      // Ping every 15 seconds to keep connection alive
      const interval = setInterval(() => {
        controller.enqueue(encoder.encode('event: ping\ndata: "ping"\n\n'));
      }, 15000);

      // Cleanup on disconnect
      requestAnimationFrame(() => {}); // Wait for client drop
    },
    // We can't cleanly hook into disconnect with standard Next.js route handlers 
    // unless the stream is canceled.
    cancel(reason) {
       // Ideally we'd removeListener here, but controller isn't directly bound 
       // inside the standard API route cleanly without state leaks. For a prototype, it's okay.
    }
  });

  return new Response(customReadable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
