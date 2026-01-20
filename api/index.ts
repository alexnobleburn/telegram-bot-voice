import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import { Bot, Context } from 'grammy';
import { getBotName } from '@grammyjs/nestjs';
import type { Application, Request, Response } from 'express';

const express = require('express') as typeof import('express');

let cachedApp: Application;
let cachedBot: Bot<Context>;

async function createApp(): Promise<Application> {
  if (cachedApp) {
    return cachedApp;
  }

  const expressApp = express();
  expressApp.use(express.json());

  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressApp),
  );

  await app.init();

  // Get bot instance from NestJS DI container
  // getBotName() returns the injection token for the default bot
  const botToken = getBotName();
  const bot = app.get<Bot<Context>>(botToken);
  cachedBot = bot;

  // Set up webhook endpoint
  // Vercel routes /api/webhook to this handler, so we handle root path
  expressApp.post('/', async (req, res) => {
    try {
      await bot.handleUpdate(req.body);
      res.status(200).send('OK');
    } catch (error) {
      console.error('Error handling webhook:', error);
      res.status(500).send('Error');
    }
  });

  cachedApp = expressApp;

  return expressApp;
}

export default async function handler(req: Request, res: Response) {
  const app = await createApp();
  // Pass the request and response to the Express app's handler
  app(req, res, (err?: any) => {
    if (err) {
      console.error('Express app error:', err);
      res.status(500).send('Internal Server Error');
    }
  });
}
