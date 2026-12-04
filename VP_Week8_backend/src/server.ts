import 'dotenv/config';
import app from './app';

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

const server = app.listen(port, function onListening() {
  console.log(`Akademik API listening on http://localhost:${port}`);
});

server.on('error', function onServerError(error: NodeJS.ErrnoException) {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already used by another program. Stop that server (Ctrl+C in its terminal) or change PORT in .env.`);
    process.exit(1);
  }
  throw error;
});
