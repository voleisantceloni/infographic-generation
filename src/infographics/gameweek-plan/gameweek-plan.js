import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Handlebars from 'handlebars';
import MediaRenderer from '../../lib/media-renderer.js';
import {
  TEAM_NAME,
  CLUB_NAME,
  DATE_FORMAT,
  GAME_STATUS,
  OUTPUT_FORMATS,
  SORTING_OPTIONS,
  AGE_SORTING_CRITERIAS_ORDER,
  SCHEDULE_SORTING_CRITERIAS_ORDER,
  TEAM_DISPLAY_NAME
} from '../../constants.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class GameweekPlan {
  constructor() {
    this.name = 'gameweek-plan';
    this.mediaRenderer = new MediaRenderer();
  }

  getMatchesFromGameWeek(calendarsData, dateString) {
    const matches = [];

    calendarsData.forEach(team => {
      const gameweekData = team.games.find(g => g.gameweek === dateString);

      if (!gameweekData || !gameweekData.game || gameweekData.game.status === GAME_STATUS.REST) {
        return;
      }

      const game = gameweekData.game;

      const homeTeam = game.homeTeam.length > 65 ? game.homeTeam.slice(0, 62).trim() + '...' : game.homeTeam;
      const awayTeam = game.awayTeam.length > 65 ? game.awayTeam.slice(0, 62).trim() + '...' : game.awayTeam;

      // Determine if our team is home or away
      const isHome = game.homeTeam.toUpperCase().includes(TEAM_NAME);
      const venue = isHome ? 'LOCAL' : 'VISITANT';

      matches.push({
        _metadata: {
          ...game
        },
        category: `${team.category} ${team.gender} ${team.level}`,
        homeTeam: isHome ? TEAM_DISPLAY_NAME : homeTeam.toUpperCase(),
        awayTeam: isHome ? awayTeam.toUpperCase() : TEAM_DISPLAY_NAME,
        venue,
        date: game.date,
        time: game.time,
        locationLabel: game.location?.label ?? 'Per confirmar',
        locationGmaps: game.location?.gmaps ?? null
      });
    });

    return matches;
  }

  sortMatches(matches, sorting) {
    if (sorting === SORTING_OPTIONS.AGE) {
      return matches.sort((a, b) => {
        const categoryComparison = AGE_SORTING_CRITERIAS_ORDER.CATEGORY.indexOf(a._metadata.category) - AGE_SORTING_CRITERIAS_ORDER.CATEGORY.indexOf(b._metadata.category);
        if (categoryComparison !== 0) return categoryComparison;

        const genderComparison = AGE_SORTING_CRITERIAS_ORDER.GENDER.indexOf(a._metadata.gender) - AGE_SORTING_CRITERIAS_ORDER.GENDER.indexOf(b._metadata.gender);
        if (genderComparison !== 0) return genderComparison;

        return AGE_SORTING_CRITERIAS_ORDER.LEVEL.indexOf(a._metadata.level) - AGE_SORTING_CRITERIAS_ORDER.LEVEL.indexOf(b._metadata.level);
      })
    }

    if (sorting === SORTING_OPTIONS.SCHEDULE) {
      return matches.sort((a, b) => {
        const venueComparison = SCHEDULE_SORTING_CRITERIAS_ORDER.VENUE.indexOf(a.venue) - SCHEDULE_SORTING_CRITERIAS_ORDER.VENUE.indexOf(b.venue);
        if (venueComparison !== 0) return venueComparison;

        const [aDay, aMonth, aYear] = a.date.split('-');
        const [bDay, bMonth, bYear] = b.date.split('-');

        const yearComparison = Number(aYear ?? Number.MAX_SAFE_INTEGER) - Number(bYear ?? Number.MAX_SAFE_INTEGER);
        if (yearComparison !== 0) return yearComparison;

        const monthComparison = Number(aMonth ?? Number.MAX_SAFE_INTEGER) - Number(bMonth ?? Number.MAX_SAFE_INTEGER);
        if (monthComparison !== 0) return monthComparison;

        const dayComparison = Number(aDay ?? Number.MAX_SAFE_INTEGER) - Number(bDay ?? Number.MAX_SAFE_INTEGER);
        if (dayComparison !== 0) return dayComparison;

        const [aHour, aMinute] = a.time.split(':');
        const [bHour, bMinute] = b.time.split(':');

        const hourComparison = Number(aHour ?? Number.MAX_SAFE_INTEGER) - Number(bHour ?? Number.MAX_SAFE_INTEGER);
        if (hourComparison !== 0) return hourComparison;

        const minuteComparison = Number(aMinute ?? Number.MAX_SAFE_INTEGER) - Number(bMinute ?? Number.MAX_SAFE_INTEGER);
        if (minuteComparison !== 0) return minuteComparison;

        return 0;
      })
    }

    return matches;
  }

  // Function to process gameweek data by date for planning
  getTemplateData(matches, dateString, options = { batchSize: null }) {
    const { batchSize } = options;

    // Format date for display
    const [day, month, year] = dateString.split('-');
    const dateObj = new Date(year, month - 1, day);
    const formattedDate = dateObj.toLocaleDateString(DATE_FORMAT.LOCALE, {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const data = {
      clubName: CLUB_NAME,
      gameweek: dateString,
      formattedDate,
      matches,
      totalMatches: matches.length,
      footerText: `Planificació Jornada ${formattedDate} • ${CLUB_NAME}`
    };

    return batchSize === null ? [data] : matches.reduce((batches, match, index) => {
      const batchIndex = Math.floor(index / batchSize);
      if (!batches[batchIndex]) {
        batches[batchIndex] = {
          ...data,
          matches: [],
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
      return `${year}-${month}-${day}-planificacio-jornada-${batchNumber}.${extension}`;
    }

    return `${year}-${month}-${day}-planificacio-jornada.${extension}`;
  }

  async execute(options) {
    const { gameweek, format, output, sorting } = options;

    // Read the data
    const calendarsData = JSON.parse(
      fs.readFileSync(path.join(__dirname, '../../../../calendar-scraping/all-calendars.json'), 'utf8')
    );

    // Read the template and CSS
    const templateSource = fs.readFileSync(
      path.join(__dirname, './gameweek-plan.hbs'),
      'utf8'
    );
    const css = fs.readFileSync(
      path.join(__dirname, './gameweek-plan.css'),
      'utf8'
    );

    // Read media-specific CSS
    const mediaCssFile = format === 'html' ? 'html.css' : format === 'pdf' ? 'pdf.css' : 'png.css';
    const mediaCss = fs.readFileSync(
      path.join(__dirname, `./${mediaCssFile}`),
      'utf8'
    );

    // Compile the template
    const template = Handlebars.compile(templateSource);

    // Process data
    const matches = this.getMatchesFromGameWeek(calendarsData, gameweek);
    const sortedMatches = this.sortMatches(matches, sorting);

    const data = this.getTemplateData(sortedMatches, gameweek, { batchSize: [OUTPUT_FORMATS.JPEG, OUTPUT_FORMATS.PNG].includes(format) ? 6 : null })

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

      console.log(`✅ Generated ${format.toUpperCase()} for gameweek plan ${gameweek}: ${generatedPath}`);
    }

    return outputDir;
  }
}

export default GameweekPlan;
