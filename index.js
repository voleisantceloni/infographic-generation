#!/usr/bin/env node

import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import InfographicGenerator from './src/infographics/infographic-generator.js';
import GameweekSummary from './src/infographics/gameweek-summary/gameweek-summary.js';
import GameweekPlan from './src/infographics/gameweek-plan/gameweek-plan.js';
import { DATE_FORMAT } from './src/constants.js';

// Initialize the infographic generator
const generator = new InfographicGenerator();

// Register infographics
generator.registerInfographic('gameweek-summary', new GameweekSummary());
generator.registerInfographic('gameweek-plan', new GameweekPlan());

// Parse command line arguments
const argv = yargs(hideBin(process.argv))
  .usage('Usage: $0 <media-type> [options]')
  .command(
    'gameweek-summary',
    'Generate a gameweek summary infographic',
    (yargs) => {
      return yargs
        .option('gameweek', {
          alias: 'g',
          describe: 'Gameweek date in format dd-mm-yyyy',
          type: 'string',
          demandOption: true
        })
        .option('format', {
          alias: 'f',
          describe: 'Output format',
          choices: ['png', 'jpeg', 'pdf', 'html'],
          default: 'png'
        })
        .option('output', {
          alias: 'o',
          describe: 'Output directory',
          type: 'string'
        })
        .option('sorting', {
          alias: 's',
          describe: 'Sorting criteria for display',
          choices: ['age', 'schedule'],
          default: 'age'
        })
        .example('$0 gameweek-summary --gameweek 05-10-2025', 'Generate PNG for October 5, 2025')
        .example('$0 gameweek-summary -g 05-10-2025 -f pdf', 'Generate PDF for October 5, 2025')
        .example('$0 gameweek-summary -g 05-10-2025 -f html -o ./custom-output', 'Generate HTML to custom directory');
    }
  )
  .command(
    'gameweek-plan',
    'Generate a gameweek plan infographic',
    (yargs) => {
      return yargs
        .option('gameweek', {
          alias: 'g',
          describe: 'Gameweek date in format dd-mm-yyyy',
          type: 'string',
          demandOption: true
        })
        .option('format', {
          alias: 'f',
          describe: 'Output format',
          choices: ['png', 'jpeg', 'pdf', 'html'],
          default: 'png'
        })
        .option('output', {
          alias: 'o',
          describe: 'Output directory',
          type: 'string'
        })
        .option('sorting', {
          alias: 's',
          describe: 'Sorting criteria for display',
          choices: ['age', 'schedule'],
          default: 'age'
        })
        .example('$0 gameweek-plan --gameweek 14-12-2025', 'Generate PNG plan for December 14, 2025')
        .example('$0 gameweek-plan -g 14-12-2025 -f pdf', 'Generate PDF plan')
        .example('$0 gameweek-plan -g 14-12-2025 -f pdf -s schedule', 'Generate PDF plan')
        .example('$0 gameweek-plan -g 14-12-2025 -f html', 'Generate HTML plan');
    }
  )
  .demandCommand(1, 'You need to specify a media type')
  .help('h')
  .alias('h', 'help')
  .epilogue('Available media types: ' + generator.listInfographics().join(', '))
  .argv;

// Main execution
async function main() {
  const mediaType = argv._[0];

  // Validate gameweek date format if provided
  if (argv.gameweek) {
    if (!DATE_FORMAT.REGEX.test(argv.gameweek)) {
      console.error(`Error: Invalid date format. Please use ${DATE_FORMAT.INPUT}`);
      console.error('Example: 05-10-2025');
      process.exit(1);
    }
  }

  try {
    await generator.generate(mediaType, argv);
  } catch (error) {
    console.error('Error generating media:', error.message);
    process.exit(1);
  }
}

main();
