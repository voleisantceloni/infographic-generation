class InfographicGenerator {
  constructor() {
    this.infographics = new Map();
  }

  registerInfographic(name, infographic) {
    this.infographics.set(name, infographic);
  }

  getInfographic(name) {
    const infographic = this.infographics.get(name);
    if (!infographic) {
      throw new Error(`Infographic '${name}' not found. Available infographics: ${Array.from(this.infographics.keys()).join(', ')}`);
    }
    return infographic;
  }

  async generate(mediaType, options) {
    const infographic = this.getInfographic(mediaType);
    return await infographic.execute(options);
  }

  listInfographics() {
    return Array.from(this.infographics.keys());
  }
}

export default InfographicGenerator;
