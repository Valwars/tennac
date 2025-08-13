/**
 * Formats a date string into 'YYYY-MM-DD' format.
 * 
 * @param {string} dateStr - The date string to format.
 * @returns {string} The formatted date string.
 */
export const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toISOString().slice(0, 10);
};

/**
 * Formats a decimal hour into 'HHhMM' format.
 * 
 * @param {number} hour - The decimal hour to format.
 * @returns {string} The formatted hour string.
 */
export const formatHour = (hour: number): string => {
    const hourInt = Math.floor(hour);
    const minutesDecimal = hour - hourInt;
    const minutes = Math.round(minutesDecimal * 60);
    const hourStr = hourInt.toString().padStart(2, '0');
    const minutesStr = minutes.toString().padStart(2, '0');
    return `${hourStr}:${minutesStr}`;
};


export const formatSlotDuration = (duration: number): string => {
    const wholeHours = Math.floor(duration);
    const minutes = Math.round((duration - wholeHours) * 60);
    return minutes > 0 ? `${wholeHours}h${minutes}` : `${wholeHours}h`;
};