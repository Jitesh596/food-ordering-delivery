import { EventEmitter } from 'node:events';

class QuickBiteEventBus extends EventEmitter {}

const eventBus = new QuickBiteEventBus();
eventBus.setMaxListeners(50);

export default eventBus;
