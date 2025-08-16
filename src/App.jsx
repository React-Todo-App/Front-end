import { useState, useEffect } from 'react'
import './App.css'
import Lists from './components/Lists';
import Form from './components/Form';
import api from "./api/axios";

const adaptFromServer = (t) => ({
  id: t.id ?? t._id,
  title: t.title,
  completed: t.completed ?? t.done ?? false,
  createdAt: t.createdAt,
  updatedAt: t.updatedAt,
});

export default function App() {
  // 로컬캐시를 초기값으로 사용(없으면 빈 배열)
  const [todoData, setTodoData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('todoData')) || [];
    } catch {
      return [];
    }
  });
  const [value, setValue] = useState('');

  // 변경 시 로컬스토리지 동기화
  useEffect(() => {
    localStorage.setItem('todoData', JSON.stringify(todoData));
  }, [todoData]);

  // 최초 마운트 시 서버에서 목록 불러오기
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/api/todos');
        
        const payload = data?.result ?? data?.data ?? data?.items ?? data;
        const list = Array.isArray(payload) ? payload : [];

        setTodoData(list.map(adaptFromServer));
      } catch (e) {
        console.error('GET /api/todos failed:', e.response?.status, e.response?.data);
        const cached = localStorage.getItem('todoData');
        if (cached) setTodoData(JSON.parse(cached));
      }
    })();
  }, []);

  // 새 할 일 추가
  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = value.trim();
    if (!title) return;

    try {
      const { data: created } = await api.post('/api/todos', { title });
      const item = adaptFromServer(created);
      setTodoData((prev) => [...prev, item]);
      setValue('');
    } catch (e) {
      console.error('POST /api/todos failed:', e.response?.status, e.response?.data);
      // 낙관적 업데이트(임시 항목)
      const temp = { id: String(Date.now()), title, completed: false };
      setTodoData((prev) => [...prev, temp]);
      setValue('');
    }
  };

  return (
    <div className="container">
      <div className="todoBlock">
        <div className="title">
          <h1>할 일 목록</h1>
        </div>

        <Lists todoData={todoData} setTodoData={setTodoData} />

        <Form handleSubmit={handleSubmit} value={value} setValue={setValue} />
      </div>
    </div>
  );
}