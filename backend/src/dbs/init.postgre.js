"use strict";

const { Sequelize } = require("sequelize");
const pgConfig = require("../configs/config.postgre");
const { countConnect } = require("../helpers/check.postgre.connect");

// Lấy db config an toàn, tránh lỗi destructure undefined
const dbConfig = pgConfig?.db || {};

const host = dbConfig.host || process.env.DEV_PG_HOST || "localhost";
const name = dbConfig.name || process.env.DEV_PG_NAME || "db_ecommerce_dev";
const port = dbConfig.port || process.env.DEV_PG_PORT || 5432;
const username = dbConfig.username || process.env.DEV_PG_USER || "postgres";
const password = dbConfig.password || process.env.DEV_PG_PASS || "postgres";
const dialect = dbConfig.dialect || "postgres";

const connectString =
  process.env.POSTGRES_URI ||
  `${dialect}://${username}:${password}@${host}:${port}/${name}`;

class Database {
  constructor() {
    this.connect();
  }

  // connect to PostgreSQL
  connect(type = "postgresql") {
    this.sequelize = new Sequelize(connectString, {
      logging: process.env.NODE_ENV === "development" ? console.log : false,
      pool: {
        max: 50,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
    });

    this.sequelize
      .authenticate()
      .then(() => {
        console.log(
          `Connected to ${name} PostgreSQL`,
          countConnect(this.sequelize)
        );
      })
      .catch((err) =>
        console.error(`Could not connect to ${type} PostgreSQL`, err)
      );
  }

  static getInstance() {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }
}

const instancePostgreSQL = Database.getInstance();

module.exports = instancePostgreSQL;