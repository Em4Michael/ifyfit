import { createApp } from './app';
import { connectDB, disconnectDB } from './config/db';
import { env } from './config/env';
import { releaseExpiredOrders } from './modules/order.service';

await connectDB();
const server = createApp().listen(env.PORT, () => console.log(`API listening on :${env.PORT}`));

const sweep = () => releaseExpiredOrders().catch((error) => console.error('Reservation sweep failed:', error));
void sweep();
const timer = setInterval(sweep, 5 * 60_000);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    clearInterval(timer);
    server.close(() => void disconnectDB().then(() => process.exit(0)));
  });
}
