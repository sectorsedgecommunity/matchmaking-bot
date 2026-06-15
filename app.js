import 'dotenv/config';
import express from 'express';
import {
  InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKeyMiddleware,
} from 'discord-interactions';
const app = express();
const PORT = process.env.PORT || 3000;

const queued = []
const minPlayers = 2;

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

    const simpleResponse = (text) => res.send({
            type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
            data: {
                flags: InteractionResponseFlags.IS_COMPONENTS_V2, 
                components: [
                    {
                        type: MessageComponentTypes.TEXT_DISPLAY,
                        content: text
                    }
                ]
            },
        });

    if (name === 'queueing') {
        if (queued.length === 0) return simpleResponse('nobody is queueing');
        let names = '';
        for (let user of queued) {
            names += user.name + '\n'
        }
        return simpleResponse(names);
    }

    if (name === 'queue') {

        const exists = queued.some(value => value.id === member.user.id);

        if (exists) {
            return simpleResponse('you are already queued');
        }

        queued.push({
            name: member.user.global_name,
            id: member.user.id
        });

        let msg = 'you have been added to the queue, now ' + queued.length + ' in queue';

        if (queued.length >= minPlayers) {
            msg += '\nminimum amount of players reached: '
            for (let user of queued) {
                msg += '<@' + user.id + '>'
            }
        }

        
        return simpleResponse(msg);
    }

    let index = 0;
    if (name === 'unqueue') {
        for (let value of queued) {
            if (value.id === member.user.id){
                queued.splice(index, 1);
                return simpleResponse('you have been removed from the queue');
            }
            index++;
        }
        return simpleResponse('you were not queueing');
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
