import React from "react";
import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { format } from "date-fns";

interface DayCellProps {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  pl: number | null;
  onPress: (date: string) => void;
}

const DayCell: React.FC<DayCellProps> = ({ date, isCurrentMonth, isToday, pl, onPress }) => {
  const dayOfMonth = format(date, "d");

  const getBackgroundColor = () => {
    if (pl === null || pl === 0) return "#1E293B"; // Card color for no trades
    return pl > 0 ? "#10B981" : "#EF4444";
  };

  const cellStyle = [
    styles.cell,
    { backgroundColor: getBackgroundColor() },
    !isCurrentMonth && styles.notCurrentMonth,
    isToday && styles.today,
  ];

  return (
    <TouchableOpacity onPress={() => onPress(format(date, "yyyy-MM-dd"))} style={cellStyle}>
      <Text style={styles.dayText}>{dayOfMonth}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cell: {
    alignItems: "center",
    aspectRatio: 1,
    borderRadius: 4,
    flex: 1,
    justifyContent: "center",
    margin: 1,
  },
  dayText: {
    color: "#F8FAFC",
    fontSize: 14,
  },
  notCurrentMonth: {
    opacity: 0.5,
  },
  today: {
    borderColor: "#F8FAFC",
    borderWidth: 1,
  },
});

export default DayCell;
