import { DataSource } from 'typeorm';
import { JOI_VALIDATION_SCHEMA } from './joi-validation';
import * as Joi from 'joi';
import { join } from 'path';
import { config } from 'dotenv';

config();

interface EnvVars {
  PORT: number;
  DB_HOST: string;
  DB_PORT: number;
  DB_USERNAME: string;
  DB_PASSWORD: string;
  DB_NAME: string;
}

const { error, value } = JOI_VALIDATION_SCHEMA.validate(process.env, {
  allowUnknown: true,
}) as { error: Joi.ValidationError | undefined; value: EnvVars };

if (error) {
  throw new Error(`Variables de entorno invalidas: ${error.message}`);
}

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: value.DB_HOST,
  port: value.DB_PORT,
  database: value.DB_NAME,
  username: value.DB_USERNAME,
  password: value.DB_PASSWORD,
  entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
  migrations: [join(__dirname, '../migrations/*{.ts,.js}')],
  synchronize: false,
});
