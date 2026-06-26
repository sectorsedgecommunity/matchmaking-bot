import 'dotenv/config';
import express from 'express';
import {
  InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKeyMiddleware,
} from 'discord-interactions';
import { msToHoursAndMinutesString } from './utils.js';
const app = express();
const PORT = process.env.PORT || 3000;

let queued = []

function unqueueDueUsers() {
    queued = queued.filter(value => value.unqueueingTimestamp > Date.now())
}

const minPlayers = 2;

app.get("/", function (req, res) {
    res.send("200 OK");
})

app.post('/interactions', verifyKeyMiddleware(process.env.PUBLIC_KEY), async function (req, res) {
  // Interaction id, type and data
  const { id, type, data, member } = req.body;

  /**
   * Handle verification requests
   */
  if (type === InteractionType.PING) {
    return res.send({ type: InteractionResponseType.PONG });
  }

  /**
   * Handle slash command requests
   * See https://discord.com/developers/docs/interactions/application-commands#slash-commands
   */
  if (type === InteractionType.APPLICATION_COMMAND) {
    const { name } = data;

    const simpleResponse = (text, ephemeral = false) => res.send({
            type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
            data: {
                flags: ephemeral ? InteractionResponseFlags.EPHEMERAL | InteractionResponseFlags.IS_COMPONENTS_V2 : InteractionResponseFlags.IS_COMPONENTS_V2, 
                components: [
                    {
                        type: MessageComponentTypes.TEXT_DISPLAY,
                        content: text
                    }
                ]
            },
        });

    

    if (name === 'queueing') {
        unqueueDueUsers();
        if (queued.length === 0) return simpleResponse('Nobody is queueing.');
        let names = '';
        for (let user of queued) {
            names += user.name + ': ' + msToHoursAndMinutesString(user.unqueueingTimestamp - Date.now().valueOf()) + ' remaining\n'
        }
        return simpleResponse(names);
    }

    if (name === 'queue') {

        const exists = queued.some(value => value.id === member.user.id);

        if (exists) {
            return simpleResponse('You are already queued!', true);
        }

        unqueueDueUsers();

        let duration = 4;
        if (req.body.data.options) duration = req.body.data.options[0].value;

        queued.push({
            name: member.user.global_name,
            id: member.user.id,
            unqueueingTimestamp: Date.now().valueOf() + duration * 60 * 60 * 1000
        });
        console.dir(queued);

        let msg = 'You have been added to the queue for ' + msToHoursAndMinutesString(duration * 60 * 60 * 1000) + '. There are now ' + queued.length + ' players queueing';
        if (queued.length >= minPlayers) {
            msg += '\nMinimum amount of players reached: '
            for (let user of queued) {
                msg += '<@' + user.id + '>'
            }
        }

        
        return simpleResponse(msg, true);
    }
    
    if (name === 'unqueue') {
        unqueueDueUsers();
        let index = 0;
        for (let value of queued) {
            if (value.id === member.user.id){
                queued.splice(index, 1);
                return simpleResponse('You have been removed from the queue.', true);
            }
            index++;
        }
        return simpleResponse('You were not queueing.', true);
    }

    console.error(`unknown command: ${name}`);
    return res.status(400).json({ error: 'unknown command' });
  }

  console.error('unknown interaction type', type);
  return res.status(400).json({ error: 'unknown interaction type' });
});

app.listen(PORT, () => {
  console.log('Listening on port', PORT);
});
