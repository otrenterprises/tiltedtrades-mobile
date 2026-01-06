import { useMemo, useCallback } from "react";
import type { Trade } from "@/types/api/trade.types";

/**
 * Represents the statistics for a single day of trading.
 */
export interface DayStats {
  pl: number;
  tradeCount: number;
  winRate: number;
  commissions: number;
  trades: Trade[];
}

/**
 * A hook that processes an array of trades to provide calendar-related data and statistics.
 * It groups trades by date and calculates daily and monthly statistics, optimized with useMemo.
 *
 * @param trades - An array of Trade objects, typically from useFilteredTrades.
 * @returns An object containing:
 *  - `tradesByDate`: A Map where keys are 'YYYY-MM-DD' strings and values are arrays of trades for that day.
 *  - `getDayStats`: A function to retrieve statistics for a specific day.
 *  - `getMonthDays`: A function to retrieve an array of day data for a given month and year.
 */
export function useCalendarData(trades: Trade[] | undefined) {
  const tradesByDate = useMemo(() => {
    const map = new Map<string, Trade[]>();
    if (!trades) return map;

    for (const trade of trades) {
      if (trade.tradingDay) {
        const dayTrades = map.get(trade.tradingDay) || [];
        dayTrades.push(trade);
        map.set(trade.tradingDay, dayTrades);
      }
    }
    return map;
  }, [trades]);

  const dayStatsByDate = useMemo(() => {
    const statsMap = new Map<string, DayStats>();
    for (const [date, dayTrades] of tradesByDate.entries()) {
      if (dayTrades.length > 0) {
        const tradeCount = dayTrades.length;
        const pl = dayTrades.reduce((sum, trade) => sum + trade.pl, 0);
        const commissions = dayTrades.reduce((sum, trade) => sum + (trade.commission || 0), 0);
        const winningTrades = dayTrades.filter((trade) => trade.pl > 0).length;
        const winRate = tradeCount > 0 ? (winningTrades / tradeCount) * 100 : 0;

        statsMap.set(date, {
          pl,
          tradeCount,
          winRate,
          commissions,
          trades: dayTrades,
        });
      }
    }
    return statsMap;
  }, [tradesByDate]);

  const getDayStats = useCallback(
    (date: string): DayStats | null => {
      return dayStatsByDate.get(date) || null;
    },
    [dayStatsByDate],
  );

  const getMonthDays = useCallback(
    (year: number, month: number): (DayStats & { date: string })[] => {
      const daysInMonth = new Date(year, month, 0).getDate();
      const monthDays: (DayStats & { date: string })[] = [];

      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month - 1, day);
        // Adjust for timezone offset to prevent off-by-one day errors
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
        const dateString = date.toISOString().split("T")[0];

        const stats = getDayStats(dateString);
        if (stats) {
          monthDays.push({ ...stats, date: dateString });
        }
      }
      return monthDays;
    },
    [getDayStats],
  );

  return { tradesByDate, getDayStats, getMonthDays };
}
