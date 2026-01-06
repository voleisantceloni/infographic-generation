import fs from 'fs/promises';
// import nodeHtmlToImage from 'node-html-to-image';
import * as Image from './render-image.js'
import * as PDF from './render-pdf.js'
// import htmlPdf from 'html-pdf-node';
import { OUTPUT_FORMATS } from '../constants.js';

class MediaRenderer {
  /**
   * Renders HTML content to various output formats
   * @param {string} html - HTML content to render
   * @param {string} outputPath - Path where the file will be saved
   * @param {string} format - Output format: 'html', 'png', or 'pdf'
   * @returns {Promise<string>} Path to the generated file
   */
  async render(html, outputPath, format) {
    switch (format) {
      case OUTPUT_FORMATS.HTML:
        return await this.renderHtml(html, outputPath);
      case OUTPUT_FORMATS.PNG:
        return await this.renderImage(html, outputPath, format);
      case OUTPUT_FORMATS.JPEG:
        return await this.renderImage(html, outputPath, format);
      case OUTPUT_FORMATS.PDF:
        return await this.renderPdf(html, outputPath);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }

  /**
   * Save HTML to file
   * @param {string} html - HTML content
   * @param {string} outputPath - Output file path
   * @returns {Promise<string>} Path to the generated file
   */
  async renderHtml(html, outputPath) {
    fs.writeFileSync(outputPath, html, 'utf8');
    return outputPath;
  }

  /**
   * Render HTML to PNG image
   * @param {string} html - HTML content
   * @param {string} outputPath - Output file path
   * @returns {Promise<string>} Path to the generated file
   */
  async renderImage(html, outputPath, format) {
    const options = {
      screenshot: {
        type: format,
        encoding: 'binary',
        omitBackground: true,
        fullPage: true,
      }
    }

    const imageBuffer = await Image.render(html, options);
    await fs.writeFile(outputPath, imageBuffer);

    return outputPath;
  }

  /**
   * Render HTML to PDF
   * @param {string} html - HTML content
   * @param {string} outputPath - Output file path
   * @returns {Promise<string>} Path to the generated file
   */
  async renderPdf(html, outputPath) {
    const options = {
      format: 'A4',
      printBackground: true,
      landscape: true,
      margin: { top: '5mm', right: '5mm', bottom: '5mm', left: '5mm' }
    };

    const pdfBuffer = await PDF.render(html, options);
    await fs.writeFile(outputPath, pdfBuffer);

    return outputPath;
  }

  /**
   * Get appropriate file extension for format
   * @param {string} format - Output format
   * @returns {string} File extension
   */
  getExtension(format) {
    switch (format) {
      case OUTPUT_FORMATS.HTML:
        return 'html';
      case OUTPUT_FORMATS.PNG:
        return 'png';
      case OUTPUT_FORMATS.JPEG:
        return 'jpg';
      case OUTPUT_FORMATS.PDF:
        return 'pdf';
      default:
        return 'png';
    }
  }
}

export default MediaRenderer;
