import { useState, useEffect, useRef } from 'react'

type Filter = 'all' | 'active' | 'done'

interface Todo {
  id: string
  text: string
  done: boolean
  createdAt: number
}

function loadTodos(): Todo[] {
  try {
    return JSON.parse(localStorage.getItem('todos') ?? '[]')
  } catch {
    return []
  }
}

function saveTodos(todos: Todo[]) {
  localStorage.setItem('todos', JSON.stringify(todos))
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  function addTodo() {
    const text = input.trim()
    if (!text) return
    setTodos(prev => [
      { id: crypto.randomUUID(), text, done: false, createdAt: Date.now() },
      ...prev,
    ])
    setInput('')
    inputRef.current?.focus()
  }

  function toggle(id: string) {
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  function remove(id: string) {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  function clearDone() {
    setTodos(prev => prev.filter(t => !t.done))
  }

  const visible = todos.filter(t => {
    if (filter === 'active') return !t.done
    if (filter === 'done') return t.done
    return true
  })

  const activeCount = todos.filter(t => !t.done).length
  const doneCount = todos.filter(t => t.done).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-100 flex flex-col items-center px-4 py-10">
      {/* Header */}
      <div className="w-full max-w-md mb-8">
        <h1 className="text-4xl font-bold text-indigo-700 tracking-tight">
          My To-Dos
        </h1>
        <p className="text-sm text-indigo-400 mt-1">
          {activeCount} left · {doneCount} done
        </p>
      </div>

      {/* Input */}
      <div className="w-full max-w-md flex gap-2 mb-6">
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTodo()}
          placeholder="What needs to be done?"
          className="flex-1 rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-indigo-400 placeholder-gray-400"
        />
        <button
          onClick={addTodo}
          disabled={!input.trim()}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Add
        </button>
      </div>

      {/* Filter tabs */}
      <div className="w-full max-w-md flex gap-1 mb-4 bg-white rounded-xl p-1 shadow-sm border border-indigo-100">
        {(['all', 'active', 'done'] as Filter[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition capitalize ${
              filter === f
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-500 hover:text-indigo-600'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Todo list */}
      <div className="w-full max-w-md flex flex-col gap-2">
        {visible.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">
            {filter === 'done'
              ? 'Nothing completed yet.'
              : filter === 'active'
              ? 'All caught up!'
              : 'Add your first task above.'}
          </div>
        )}

        {visible.map(todo => (
          <div
            key={todo.id}
            className={`flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm border transition ${
              todo.done ? 'border-gray-100 opacity-60' : 'border-indigo-100'
            }`}
          >
            {/* Checkbox */}
            <button
              onClick={() => toggle(todo.id)}
              className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                todo.done
                  ? 'bg-indigo-500 border-indigo-500'
                  : 'border-gray-300 hover:border-indigo-400'
              }`}
              aria-label={todo.done ? 'Mark incomplete' : 'Mark complete'}
            >
              {todo.done && (
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>

            {/* Text */}
            <span
              className={`flex-1 text-sm leading-snug break-words ${
                todo.done ? 'line-through text-gray-400' : 'text-gray-800'
              }`}
            >
              {todo.text}
            </span>

            {/* Delete */}
            <button
              onClick={() => remove(todo.id)}
              className="flex-shrink-0 text-gray-300 hover:text-red-400 transition p-2 -mr-1"
              aria-label="Delete task"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Clear completed */}
      {doneCount > 0 && (
        <button
          onClick={clearDone}
          className="mt-6 text-xs text-gray-400 hover:text-red-400 transition underline underline-offset-2"
        >
          Clear {doneCount} completed
        </button>
      )}
    </div>
  )
}
