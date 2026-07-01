import { useEffect, useRef, useState } from 'react';
import FloatingStudyAssistantButton from './components/FloatingStudyAssistantButton';
import TopNav from './components/TopNav';
import RoleHomePage from './pages/RoleHomePage';
import StudentPage from './pages/StudentPage';
import StudyAssistantPage from './pages/StudyAssistantPage';
import TeacherPage from './pages/TeacherPage';
import { PAGE_KEYS } from './utils/constants';
import { loadAllData, saveGameResults, saveResources, saveSubmissions, saveTasks, STORAGE_CLIENT_ID } from './utils/storage';

const pathByPage = {
  [PAGE_KEYS.TEACHER_HOME]: '/teacher',
  [PAGE_KEYS.TEACHER]: '/teacher/app',
  [PAGE_KEYS.STUDENT_HOME]: '/student',
  [PAGE_KEYS.STUDENT]: '/student/app',
  [PAGE_KEYS.STUDY_ASSISTANT]: '/study-assistant',
};

const pageFromPath = () => {
  const path = window.location.pathname;
  if (path.startsWith('/teacher/app')) return PAGE_KEYS.TEACHER;
  if (path.startsWith('/teacher')) return PAGE_KEYS.TEACHER_HOME;
  if (path.startsWith('/study-assistant')) return PAGE_KEYS.STUDY_ASSISTANT;
  if (path.startsWith('/student/app')) return PAGE_KEYS.STUDENT;
  if (path.startsWith('/student')) return PAGE_KEYS.STUDENT_HOME;
  return PAGE_KEYS.STUDENT_HOME;
};

export default function App() {
  const [activePage, setActivePage] = useState(() => pageFromPath());
  const [{ tasks, resources, submissions, gameResults }, setData] = useState(() => loadAllData());
  const isHydratingSharedData = useRef(false);

  const reloadSharedData = () => {
    isHydratingSharedData.current = true;
    setData(loadAllData());
  };

  const navigate = (page, options = {}) => {
    const path = pathByPage[page] || '/';
    const target = options.module ? `${path}#${options.module}` : path;
    setActivePage(page);
    if (`${window.location.pathname}${window.location.hash}` !== target) {
      const method = options.replace ? 'replaceState' : 'pushState';
      window.history[method]({}, '', target);
    }
    if (!options.keepScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (window.location.pathname === '/') {
      window.history.replaceState({}, '', pathByPage[PAGE_KEYS.STUDENT_HOME]);
      setActivePage(PAGE_KEYS.STUDENT_HOME);
    }
    const syncRoute = () => setActivePage(pageFromPath());
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  useEffect(() => {
    if (isHydratingSharedData.current) return;
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    if (isHydratingSharedData.current) return;
    saveResources(resources);
  }, [resources]);

  useEffect(() => {
    if (isHydratingSharedData.current) return;
    saveSubmissions(submissions);
  }, [submissions]);

  useEffect(() => {
    if (isHydratingSharedData.current) return;
    saveGameResults(gameResults);
  }, [gameResults]);

  useEffect(() => {
    if (isHydratingSharedData.current) {
      isHydratingSharedData.current = false;
    }
  }, [tasks, resources, submissions, gameResults]);

  useEffect(() => {
    const syncSharedData = (event) => {
      if (event?.detail?.source === STORAGE_CLIENT_ID || event?.data?.source === STORAGE_CLIENT_ID) {
        return;
      }
      reloadSharedData();
    };
    const handleStorage = (event) => {
      if (event.key) {
        reloadSharedData();
      }
    };

    window.addEventListener('learning-platform-data-change', syncSharedData);
    window.addEventListener('storage', handleStorage);

    let channel;
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel('learning-platform-data');
      channel.addEventListener('message', syncSharedData);
    }

    return () => {
      window.removeEventListener('learning-platform-data-change', syncSharedData);
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, []);

  const addTask = (task, taskResources) => {
    setData((current) => ({
      ...current,
      tasks: [task, ...current.tasks],
      resources: [...taskResources.map((resource) => ({ ...resource, taskId: task.id })), ...current.resources],
    }));
  };

  const deleteTask = (taskId) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.filter((task) => task.id !== taskId),
      resources: current.resources.filter((resource) => resource.taskId !== taskId),
      submissions: current.submissions.filter((submission) => submission.taskId !== taskId),
    }));
  };

  const addSubmission = (submission) => {
    setData((current) => ({
      ...current,
      submissions: [submission, ...current.submissions],
    }));
    navigate(PAGE_KEYS.STUDENT);
  };

  const addGameResult = (result) => {
    setData((current) => ({
      ...current,
      gameResults: [result, ...current.gameResults],
    }));
  };

  const renderPage = () => {
    if (activePage === PAGE_KEYS.TEACHER_HOME) {
      return <RoleHomePage role="teacher" tasks={tasks} submissions={submissions} gameResults={gameResults} onNavigate={navigate} />;
    }
    if (activePage === PAGE_KEYS.TEACHER) {
      return (
        <TeacherPage
          tasks={tasks}
          resources={resources}
          submissions={submissions}
          gameResults={gameResults}
          initialModule={window.location.hash.replace('#', '')}
          onAddTask={addTask}
          onDeleteTask={deleteTask}
        />
      );
    }
    if (activePage === PAGE_KEYS.STUDENT_HOME) {
      return <RoleHomePage role="student" tasks={tasks} submissions={submissions} gameResults={gameResults} onNavigate={navigate} />;
    }
    if (activePage === PAGE_KEYS.STUDENT) {
      return (
        <StudentPage
          tasks={tasks}
          resources={resources}
          submissions={submissions}
          gameResults={gameResults}
          initialModule={window.location.hash.replace('#', '')}
          onAddSubmission={addSubmission}
          onAddGameResult={addGameResult}
        />
      );
    }
    if (activePage === PAGE_KEYS.STUDY_ASSISTANT) {
      return <StudyAssistantPage />;
    }
    return <RoleHomePage role="student" tasks={tasks} submissions={submissions} onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-paper text-ink">
      <div className="site-bg" />
      <TopNav activePage={activePage} onNavigate={navigate} />
      {renderPage()}
      <FloatingStudyAssistantButton activePage={activePage} onNavigate={navigate} />
    </div>
  );
}
