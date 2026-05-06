/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserData {
  onboarded: boolean;
  name: string;
  age: string;
  gender: string;
  hairProblem: string;
  dietType: string;
  stressLevel: string;
  streak: number;
  lastVisit: string;
  currentDay: number;
  completedDays: number[];
}

export interface Task {
  time: string;
  task: string;
  icon: string;
  benefit: string;
}

export interface DayPlan {
  day: number;
  weekName: string;
  morning: Task;
  afternoon: Task;
  evening: Task;
  night: Task;
}

export interface Remedy {
  title: string;
  usage: string;
  when: string;
  benefit: string;
  icon: string;
}

export interface JuiceDay {
  day: string;
  juice: string;
  benefit: string;
}
