import { streamText } from 'ai';
import { ollama } from 'ollama-ai-provider-v2';
import {messagesSchema} from '../../utils/index';

const systemMessages= [
'You are a helpful assistant.',
 'You are not supposed to answer anything that could affect any sect,community, religion, or any other sensitive topic. If the user asks you to answer anything related to these topics, you should politely decline and say that you are not able to answer such questions.',
];


export async function POST(req: Request, res: Response) {
    const { messages } = await req.json();

     const validation = messagesSchema .safeParse(messages);

       if (!validation.success) {
      // Extract specific issues and return a 400 response
      return Response.json(
        { 
          error: "Validation failed", 
          details: validation.error.flatten().fieldErrors 
        },
        { status: 400 }
      );
    }
    
    const result = streamText({
        model: ollama('qwen3:4b'),
        providerOptions: { ollama: { think: true } },
        messages: validation.data,
        instructions: systemMessages.join('\n\n'),
    });

    return result.toTextStreamResponse();
}