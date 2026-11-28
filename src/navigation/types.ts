export type TaskFilter = 'priorizadas' | 'todas' | 'pendentes' | 'atrasadas' | 'concluidas';

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Home: undefined;
  Menu: undefined;
  Agenda: undefined;
  Tasks: { filter?: TaskFilter } | undefined;
  TaskForm: { taskId?: number; materiaId?: number } | undefined;
  StudyTime: undefined;
  StudyTotal: undefined;
  Timer: undefined;
  Percentage: undefined;
  Performance: undefined;
  Subjects: undefined;
  SubjectForm: { subjectId?: number } | undefined;
  SubjectDetail: { subjectId: number; nome?: string };
  Account: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  WeeklyGoal: undefined;
};
