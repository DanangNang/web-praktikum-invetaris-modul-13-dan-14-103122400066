import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { Request, Response } from 'express';
import helmet from 'helmet';
import { AppModule } from '../src/app.module.js';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';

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

export default async function handler(req: Request, res: Response) {
    await bootstrap();
    return server(req, res);
}