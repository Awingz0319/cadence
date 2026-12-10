import {
    parseISO,
    differenceInCalendarDays,
    subDays,
    startOfDay,
} from "date-fns";

/**
 * Calculates current streak and longest streak from an array of completion dates (YYYY-MM-DD strings).
 */
export function calculateStreaks(dateStrings = []) {
    if (!dateStrings || dateStrings.length === 0) {
        return { currentStreak: 0, longestStreak: 0 };
    }

    const today = startOfDay(new Date());

    // 1. Deduplicate, parse as local calendar dates, filter out future dates, and sort newest-first
    const sortedDates = Array.from(new Set(dateStrings))
        .map((d) => startOfDay(parseISO(d)))
        .filter((d) => differenceInCalendarDays(today, d) >= 0)
        .sort((a, b) => b - a);

    if (sortedDates.length === 0) {
        return { currentStreak: 0, longestStreak: 0 };
    }

    let currentStreak = 0;
    let longestStreak = 0;

    // 2. Streak stays alive if completed today (0) or yesterday (1); resets to 0 if >= 2 days ago
    const daysSinceLatest = differenceInCalendarDays(today, sortedDates[0]);
    const isStreakActive = daysSinceLatest === 0 || daysSinceLatest === 1;

    // 3. Calculate current consecutive streak
    if (isStreakActive) {
        let expectedDate = sortedDates[0];
        for (const date of sortedDates) {
            if (differenceInCalendarDays(expectedDate, date) === 0) {
                currentStreak++;
                expectedDate = subDays(expectedDate, 1);
            } else {
                break;
            }
        }
    }

    // 4. Calculate all-time longest streak
    for (let i = 0; i < sortedDates.length; i++) {
        let tempStreak = 1;
        for (let j = i; j < sortedDates.length - 1; j++) {
            if (
                differenceInCalendarDays(sortedDates[j], sortedDates[j + 1]) ===
                1
            ) {
                tempStreak++;
            } else {
                break;
            }
        }
        if (tempStreak > longestStreak) {
            longestStreak = tempStreak;
        }
    }

    return { currentStreak, longestStreak };
}
