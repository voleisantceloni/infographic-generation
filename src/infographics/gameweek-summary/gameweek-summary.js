import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Handlebars from 'handlebars';
import MediaRenderer from '../../lib/media-renderer.js';
import {
  TEAM_NAME,
  CLUB_NAME,
  TEAM_DISPLAY_NAME,
  VOLLEYBALL_POINTS,
  DATE_FORMAT,
  MAX_SETS,
  RESULT_LABELS,
  RESULT_CLASSES,
  GAME_STATUS
} from '../../constants.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class GameweekSummary {
  constructor() {
    this.name = 'gameweek-summary';
    this.mediaRenderer = new MediaRenderer();
  }

  // Function to parse sets from string array to game.sets ? number : []s
  parseSets(sets) {
    return sets.map(set => {
      if (set === '-') return '-';
      const scores = set.split(' - ');
      return scores.length === 2 ? { home: parseInt(scores[0]), away: parseInt(scores[1]) } : '-';
    });
  }

  // Function to process gameweek data by date
  processGameweekByDate(calendarsData, dateString, options = { batchSize: null }) {
    const { batchSize } = options;

    const matches = [];
    let wins = 0;
    let losses = 0;
    let setsWon = 0;
    let setsLost = 0;

    calendarsData.forEach(team => {
      const gameweekData = team.games.find(g => g.gameweek === dateString);

      if (!gameweekData || !gameweekData.game || gameweekData.game.status === GAME_STATUS.REST) {
        return;
      }

      const game = gameweekData.game;

      // Determine if our team is home or away
      const isHome = game.homeTeam.includes(TEAM_NAME);

      const homeTeam = game.homeTeam.length > 65 ? game.homeTeam.slice(0, 62).trim() + '...' : game.homeTeam;
      const awayTeam = game.awayTeam.length > 65 ? game.awayTeam.slice(0, 62).trim() + '...' : game.awayTeam;

      if (game.status !== GAME_STATUS.COMPLETED) {
        const result = game.status === GAME_STATUS.CANCELLED ? 'CANDEL·LAT' : 'POSTPOSAT';

        matches.push({
          category: `${team.category} ${team.gender} ${team.level}`,
          isHome: isHome,
          homeTeam: homeTeam,
          awayTeam: awayTeam,
          homeSets: [
            { score: '-', isWinner: false },
            { score: '-', isWinner: false },
            { score: '-', isWinner: false },
            { score: '-', isWinner: false },
            { score: '-', isWinner: false }
          ],
          awaySets: [
            { score: '-', isWinner: false },
            { score: '-', isWinner: false },
            { score: '-', isWinner: false },
            { score: '-', isWinner: false },
            { score: '-', isWinner: false }
          ],
          homeSetsWon: 0,
          awaySetsWon: 0,
          homePointsWon: 0,
          awayPointsWon: 0,
          homeIsWinner: false,
          awayIsWinner: false,
          result: result,
          resultClass: ''
        });

        return;
      }

      const parsedSets = this.parseSets(game.sets ?? ['-', '-', '-', '-', '-']);

      // Count sets won by each team
      let homeSetsWon = game.score ? Number.parseInt(game.score.split('-')[0]) : 0;
      let awaySetsWon = game.score ? Number.parseInt(game.score.split('-')[1]) : 0;

      parsedSets.forEach(set => {
        if (set !== '-') {
          if (set.home > set.away) homeSetsWon++;
          else awaySetsWon++;
        }
      });

      // Determine match result for our team
      const ourSetsWon = isHome ? homeSetsWon : awaySetsWon;
      const opponentSetsWon = isHome ? awaySetsWon : homeSetsWon;
      const isWin = ourSetsWon > opponentSetsWon;

      if (isWin) {
        wins++;
      } else {
        losses++;
      }

      setsWon += ourSetsWon;
      setsLost += opponentSetsWon;

      // Extract individual set scores
      const homeSets = [];
      const awaySets = [];

      parsedSets.forEach(set => {
        if (set === '-') {
          homeSets.push({ score: '-', isWinner: false });
          awaySets.push({ score: '-', isWinner: false });
        } else {
          homeSets.push({ score: set.home, isWinner: set.home > set.away });
          awaySets.push({ score: set.away, isWinner: set.away > set.home });
        }
      });

      // Pad to 5 sets
      while (homeSets.length < MAX_SETS) {
        homeSets.push({ score: '-', isWinner: false });
        awaySets.push({ score: '-', isWinner: false });
      }

      matches.push({
        category: `${team.category} ${team.gender} ${team.level}`,
        isHome: isHome,
        homeTeam: isHome ? TEAM_DISPLAY_NAME : homeTeam.toUpperCase(),
        awayTeam: isHome ? awayTeam.toUpperCase() : TEAM_DISPLAY_NAME,
        homeSets,
        awaySets,
        homeSetsWon,
        awaySetsWon,
        homeIsWinner: homeSetsWon > awaySetsWon,
        awayIsWinner: awaySetsWon > homeSetsWon,
        result: isWin ? RESULT_LABELS.WIN : RESULT_LABELS.LOSS,
        resultClass: isWin ? RESULT_CLASSES.WIN : RESULT_CLASSES.LOSS
      });
    });

    // Calculate points based on volleyball rules:
    // 3 points per game won 3-0 or 3-1
    // 2 points per game won 3-2
    // 1 point per game lost 2-3
    // 0 points otherwise
    let points = 0;

    matches.forEach(match => {
      const isOurTeamHome = match.homeTeam === TEAM_NAME;
      const ourSets = isOurTeamHome ? match.homeSetsWon : match.awaySetsWon;
      const opponentSets = isOurTeamHome ? match.awaySetsWon : match.homeSetsWon;

      if (ourSets === 3 && (opponentSets === 0 || opponentSets === 1)) {
        // Won 3-0 or 3-1
        points += VOLLEYBALL_POINTS.WIN_3_0;
      } else if (ourSets === 3 && opponentSets === 2) {
        // Won 3-2
        points += VOLLEYBALL_POINTS.WIN_3_2;
      } else if (ourSets === 2 && opponentSets === 3) {
        // Lost 2-3
        points += VOLLEYBALL_POINTS.LOSS_2_3;
      }
      // Otherwise 0 points (lost 0-3 or 1-3)
    });

    // Format date for display (dd-mm-yyyy to more readable format)
    const [day, month, year] = dateString.split('-');
    const dateObj = new Date(year, month - 1, day);
    const formattedDate = dateObj.toLocaleDateString(DATE_FORMAT.LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });

    const data = {
      clubName: CLUB_NAME,
      gameweek: dateString,
      stats: {
        wins,
        losses,
        setsWon,
        points
      },
      matches,
      footerText: `Jornada ${formattedDate} • ${CLUB_NAME}`
    };

    return batchSize === null ? [data] : matches.reduce((batches, match, index) => {
      const batchIndex = Math.floor(index / batchSize);
      if (!batches[batchIndex]) {
        batches[batchIndex] = {
          ...data,
          matches: []
        };
      }
      batches[batchIndex].matches.push(match);
      return batches;
    }, []);
  }

  getFileName(gameweek, format, batchNumber = null) {
    const [day, month, year] = gameweek.split('-');
    const extension = this.mediaRenderer.getExtension(format);


    if (batchNumber !== null) {
      return `${year}-${month}-${day}-resultats-jornada-${batchNumber}.${extension}`;
    }

    return `${year}-${month}-${day}-resultats-jornada.${extension}`;
  }

  async execute(options) {
    const { gameweek, format, output } = options;

    // Read the data
    const calendarsData = JSON.parse(
      fs.readFileSync(path.join(__dirname, '../../../../calendar-scraping/all-calendars.json'), 'utf8')
    );

    // Read the template and CSS
    const templateSource = fs.readFileSync(
      path.join(__dirname, './gameweek-summary.hbs'),
      'utf8'
    );
    const css = fs.readFileSync(
      path.join(__dirname, './gameweek-summary.css'),
      'utf8'
    );
    const mediaCss = fs.readFileSync(
      path.join(__dirname, `./${format}.css`),
      'utf8'
    );

    // Compile the template
    const template = Handlebars.compile(templateSource);

    // Process data
    const data = this.processGameweekByDate(calendarsData, gameweek, { batchSize: format === 'png' ? 6 : null });

    // Determine output path
    const outputDir = output || path.join(__dirname, '../../../output');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    for (let i = 0; i < data.length; i++) {
      const batchData = data[i];

      const html = template({ ...batchData, css, mediaCss });

      const fileName = this.getFileName(gameweek, format, data.length > 1 ? i + 1 : null);
      const outputPath = path.join(outputDir, fileName);

      // Generate media using the renderer
      const generatedPath = await this.mediaRenderer.render(html, outputPath, format);

      console.log(`✅ Generated ${format.toUpperCase()} for gameweek ${gameweek}: ${generatedPath}`);
    }

    return outputDir;
  }
}

export default GameweekSummary;
