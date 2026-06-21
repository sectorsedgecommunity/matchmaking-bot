import 'dotenv/config';
import { InstallGlobalCommands } from './utils.js';


const QUEUE_COMMAND =  {
  name: 'queue',
  description: "Join the queue. You'll be pinged if a match is found",
  type: 1,
  integration_types: [0, 1],
  contexts: [0, 1, 2],
    "options": [
    {
        "name": "duration",
        "description": "How many hours to stay in the queue for (e.g. 3.5). Defaults to 4 hours.",
        "type": 10, // float
        "required": false
    },
  ]
}

const UNQUEUE_COMMAND =  {
  name: 'unqueue',
  description: 'Remove yourself from the queue',
  type: 1,
  integration_types: [0, 1],
  contexts: [0, 1, 2]
}

const QUEUEING_COMMAND =  {
  name: 'queueing',
  description: 'See who is queueing',
  type: 1,
  integration_types: [0, 1],
  contexts: [0, 1, 2],
}

const ALL_COMMANDS = [QUEUE_COMMAND, UNQUEUE_COMMAND, QUEUEING_COMMAND];

InstallGlobalCommands(process.env.APP_ID, ALL_COMMANDS);