import { PrismaClient } from '@prisma/client';
import express from 'express';
import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import morgan from 'morgan';
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import path from 'path';
import { fileURLToPath } from 'url';
import { ChatPromptTemplate, PromptTemplate } from '@langchain/core/prompts';
import z from 'zod';
import { tool } from '@langchain/core/tools';
import { StringOutputParser } from '@langchain/core/output_parsers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const prisma = new PrismaClient();
// const client = new OpenAI({
//     apiKey: process.env.OPENAI_API_KEY,
// });

const LLM = new ChatGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_API_KEY,
    model: "gemini-2.0-flash",
    temperature: 0
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'views')));

// Serve the chat interface
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Chat endpoint using LangChain
app.get('/chain', async (_, res) => {
    // const ResponseSchema = z.object({
    //     number: z.number().describe("The random number you're gonna guess."),
    //     reason: z
    //         .string()
    //         .describe("Why did you guess this random number?"),
    // });

    const promptTemplate = ChatPromptTemplate.fromMessages([
        ["user", "Tell me a random number?"],
    ])

    const chain = promptTemplate.pipe(LLM).pipe(new StringOutputParser());

    const response = await chain.invoke({});
    console.log(chain?.getGraph());

    res.json({
        // number: response?.number || "not coming",
        // reason: response?.reason || "not coming",
        response,
    });
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Express Server is running on port ${PORT}`);
});