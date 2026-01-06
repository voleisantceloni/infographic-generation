export const TEAM_NAME = 'SANT CELONI';
export const TEAM_DISPLAY_NAME = 'CV SANT CELONI';
export const CLUB_NAME = 'Club Esportiu de Voleibol';

export const OUTPUT_FORMATS = {
  PNG: 'png',
  JPEG: 'jpeg',
  PDF: 'pdf',
  HTML: 'html'
};

export const SORTING_OPTIONS = {
  AGE: 'age',
  SCHEDULE: 'schedule'
}

export const AGE_SORTING_CRITERIAS_ORDER = {
  CATEGORY: ['Benjamí', 'Aleví', 'Infantil', 'Cadet', 'Juvenil', 'Sènior', 'Masters'],
  GENDER: ['Femení', 'Masculí', 'Mixt'],
  LEVEL: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z']
};

export const SCHEDULE_SORTING_CRITERIAS_ORDER = {
  VENUE: ['LOCAL', 'VISITANT'],
};

export const VOLLEYBALL_POINTS = {
  WIN_3_0: 3,
  WIN_3_1: 3,
  WIN_3_2: 2,
  LOSS_2_3: 1,
  LOSS_0_3: 0,
  LOSS_1_3: 0
};

export const DATE_FORMAT = {
  INPUT: 'dd-mm-yyyy',
  LOCALE: 'ca-ES',
  REGEX: /^\d{2}-\d{2}-\d{4}$/
};

export const MAX_SETS = 5;

export const RESULT_LABELS = {
  WIN: 'VICTÒRIA',
  LOSS: 'DERROTA'
};

export const RESULT_CLASSES = {
  WIN: 'win',
  LOSS: 'loss'
};

export const GAME_STATUS = {
  PENDING: 'Pending',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REST: 'Rest'
}
