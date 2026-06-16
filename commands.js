import 'dotenv/config';
import { InstallGlobalCommands } from './utils.js';


const QUEUE_COMMAND =  {
  name: 'queue',
  description: 'queue up and get a ping if a match is found',
  type: 1,
  integration_types: [0, 1],
  contexts: [0, 1, 2],
    "options": [
    {
        "name": "duration",
        "description": "How many hours until you are removed from the queue automatically (e.g. 3.5). Defaults to 4 hours.",
        "type": 10, // float
        "required": false
    },
  ]
}

const UNQUEUE_COMMAND =  {
  name: 'unqueue',
  description: 'remove yourself from the queue',
  type: 1,
  integration_types: [0, 1],
  contexts: [0, 1, 2]
}

const QUEUEING_COMMAND =  {
  name: 'queueing',
  description: 'see who is queueing',
  type: 1,
  integration_types: [0, 1],
  contexts: [0, 1, 2],
}

const ALL_COMMANDS = [QUEUE_COMMAND, UNQUEUE_COMMAND, QUEUEING_COMMAND];

InstallGlobalCommands(process.env.APP_ID, ALL_COMMANDS);