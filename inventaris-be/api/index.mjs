import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express from 'express';
import helmet from 'helmet';
import { AppModule } from '../dist/app.module.js';
import { HttpExceptionFilter } from '../dist/common/filters/http-exception.filter.js';

const server = express();
let isInitialized = false;

async function bootstrap() {
    if (!isInitialized) {
        const app = await NestFactory.create(AppModule, new ExpressAdapter(server));

        app.use(helmet());

        const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());
        app.enableCors({ origin: corsOrigin ?? '*' });

        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true,
            }),
        );
        app.useGlobalFilters(new HttpExceptionFilter());

        await app.init();
        isInitialized = true;
    }
}

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
    }

    await bootstrap();
    return server(req, res);
}