import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Stack,
  Button,
  Divider,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  Assignment,
  Add,
  Edit,
  Delete,
  CheckCircle,
  PendingActions,
  HourglassBottom,
} from '@mui/icons-material';
import { useAppSelector } from '@/store/hooks';
import { selectUser } from '@/store/slices/authSlice';

/* ================= TYPES ================= */
type Status = 'Todo' | 'In Progress' | 'Completed';
type Priority = 'High' | 'Medium' | 'Low';

interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  status: Status;
  priority: Priority;
}

/* ================= FAKE TASKS ================= */
const fakeTasks: Task[] = [
  {
    id: 'T-101',
    title: 'Prepare Q1 Financial Report',
    description: 'Compile revenue, expense and profit data for Q1.',
    assignee: 'Finance Team',
    dueDate: '15 Jan 2026',
    status: 'In Progress',
    priority: 'High',
  },
  {
    id: 'T-102',
    title: 'Client onboarding documentation',
    description: 'Create onboarding guide for new enterprise clients.',
    assignee: 'Sarah Johnson',
    dueDate: '18 Jan 2026',
    status: 'Todo',
    priority: 'Medium',
  },
  {
    id: 'T-103',
    title: 'Production deployment',
    description: 'Deploy version 2.3.0 to production environment.',
    assignee: 'DevOps Team',
    dueDate: '10 Jan 2026',
    status: 'Completed',
    priority: 'High',
  },
];

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/* ================= HELPERS ================= */
const statusColor = (status: Status) =>
  status === 'Completed'
    ? 'success'
    : status === 'In Progress'
    ? 'warning'
    : 'default';

const priorityColor = (priority: Priority) =>
  priority === 'High'
    ? 'error'
    : priority === 'Medium'
    ? 'warning'
    : 'info';

const statusIcon = (status: Status) =>
  status === 'Completed' ? (
    <CheckCircle />
  ) : status === 'In Progress' ? (
    <HourglassBottom />
  ) : (
    <PendingActions />
  );

/* ================= COMPONENT ================= */
const TasksPage: React.FC = () => {
  const user = useAppSelector(selectUser);
  const [tasks, setTasks] = useState<Task[]>(fakeTasks);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignee: '',
    dueDate: '',
    status: 'Todo' as Status,
    priority: 'Medium' as Priority,
  });

  /* ================= LOAD TASKS (API + FAKE) ================= */
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/tasks`);
        if (!res.ok) throw new Error();
        const apiTasks = await res.json();
        if (Array.isArray(apiTasks) && apiTasks.length > 0) {
          setTasks(apiTasks);
        }
      } catch {
        // API fail → fakeTasks already shown
        console.warn('Tasks API failed, using fake data');
      }
    };

    loadTasks();
  }, []);

  if (!user) return null;

  /* ================= CREATE TASK (API + UI) ================= */
  const handleCreateTask = async () => {
    if (!form.title || !form.assignee || !form.dueDate) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const payload = {
        ...form,
      };

      const res = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error();

      const savedTask: Task = await res.json();

      // 👇 TOP par add (same card size automatically)
      setTasks((prev) => [savedTask, ...prev]);

      setForm({
        title: '',
        description: '',
        assignee: '',
        dueDate: '',
        status: 'Todo',
        priority: 'Medium',
      });
      setOpen(false);
    } catch {
      alert('Failed to create task');
    }
  };

  return (
    <Box>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ md: 'center' }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight={600}>
            Tasks
          </Typography>
          <Typography color="text.secondary">
            Track, manage and monitor work items
          </Typography>
        </Box>

        {(user.role === 'admin' || user.role === 'manager') && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpen(true)}
          >
            Create Task
          </Button>
        )}
      </Stack>

      <Divider sx={{ mb: 3 }} />

      {/* Tasks Grid (SAME CARD SIZE) */}
      <Grid container spacing={2}>
        {tasks.map((task) => (
          <Grid item xs={12} key={task.id}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Assignment color="primary" />
                    <Typography variant="h6">
                      {task.title}
                    </Typography>
                    <Chip size="small" label={task.id} />
                  </Stack>

                  <Typography variant="body2" color="text.secondary">
                    {task.description}
                  </Typography>

                  <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Stack direction="row" spacing={2}>
                      <Typography variant="body2">
                        <b>Assignee:</b> {task.assignee}
                      </Typography>
                      <Typography variant="body2">
                        <b>Due:</b> {task.dueDate}
                      </Typography>
                    </Stack>

                    <Stack direction="row" spacing={1}>
                      <Chip
                        icon={statusIcon(task.status)}
                        label={task.status}
                        color={statusColor(task.status)}
                      />
                      <Chip
                        label={task.priority}
                        color={priorityColor(task.priority)}
                        variant="outlined"
                      />
                    </Stack>
                  </Stack>

                  {(user.role === 'admin' || user.role === 'manager') && (
                    <Stack
                      direction="row"
                      spacing={1}
                      justifyContent="flex-end"
                    >
                      <Button size="small" startIcon={<Edit />}>
                        Edit
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        startIcon={<Delete />}
                      >
                        Delete
                      </Button>
                    </Stack>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* ================= CREATE TASK MODAL ================= */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create Task</DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <Stack spacing={2}>
            <TextField
              label="Task Title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              fullWidth
            />

            <TextField
              label="Description"
              multiline
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              fullWidth
            />

            <TextField
              label="Assignee"
              value={form.assignee}
              onChange={(e) =>
                setForm({ ...form, assignee: e.target.value })
              }
              fullWidth
            />

            <TextField
              type="date"
              label="Due Date"
              InputLabelProps={{ shrink: true }}
              value={form.dueDate}
              onChange={(e) =>
                setForm({ ...form, dueDate: e.target.value })
              }
              fullWidth
            />

            <TextField
              select
              label="Status"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as Status })
              }
              fullWidth
            >
              <MenuItem value="Todo">Todo</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
            </TextField>

            <TextField
              select
              label="Priority"
              value={form.priority}
              onChange={(e) =>
                setForm({ ...form, priority: e.target.value as Priority })
              }
              fullWidth
            >
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="Low">Low</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateTask}>
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TasksPage;
