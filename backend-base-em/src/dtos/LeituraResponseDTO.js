class LeituraResponseDTO {
  constructor(leitura) {
    const plain = typeof leitura.toJSON === 'function' ? leitura.toJSON() : leitura;

    this.id = plain.id;
    this.station_id = plain.station_id;
    this.timestamp = plain.timestamp instanceof Date
      ? plain.timestamp.toISOString()
      : new Date(plain.timestamp).toISOString();
    this.temperature_c = Number(plain.temperature_c);
    this.humidity_pct = Number(plain.humidity_pct);
  }

  toJSON() {
    return {
      id: this.id,
      station_id: this.station_id,
      timestamp: this.timestamp,
      temperature_c: this.temperature_c,
      humidity_pct: this.humidity_pct
    };
  }

  static fromModel(leitura) {
    return new LeituraResponseDTO(leitura).toJSON();
  }

  static collection(leituras) {
    return leituras.map((leitura) => LeituraResponseDTO.fromModel(leitura));
  }
}

module.exports = LeituraResponseDTO;
