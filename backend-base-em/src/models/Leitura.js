const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Leitura extends Model {}

Leitura.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false
    },
    station_id: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'station_id é obrigatório.'
        }
      }
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      validate: {
        isDate: {
          msg: 'timestamp deve ser uma data válida.'
        }
      }
    },
    temperature_c: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: {
        isFloat: {
          msg: 'temperature_c deve ser numérico.'
        }
      }
    },
    humidity_pct: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: {
        min: {
          args: [0],
          msg: 'humidity_pct deve ser maior ou igual a 0.'
        },
        max: {
          args: [100],
          msg: 'humidity_pct deve ser menor ou igual a 100.'
        },
        isFloat: {
          msg: 'humidity_pct deve ser numérico.'
        }
      }
    }
  },
  {
    sequelize,
    modelName: 'Leitura',
    tableName: 'leituras',
    schema: 'public',
    timestamps: false
  }
);

module.exports = Leitura;
