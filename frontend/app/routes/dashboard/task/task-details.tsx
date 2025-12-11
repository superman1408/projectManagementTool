import { BackButton } from '@/components/back-button';
import type { Route } from "../../../+types/root";
import { Loader } from '@/components/loader';
import { CommentSection } from '@/components/task/comment-section';
import { SubTaskDetails } from '@/components/task/sub-tasks';
import { TaskActivity } from '@/components/task/task-activity';
import { TaskAssigneesSelector } from '@/components/task/task-assignees-selector';
import TaskDescription from '@/components/task/task-description';
import { TaskPrioritySelector } from '@/components/task/task-priority-selector';
import { TaskStatusSelector } from '@/components/task/task-status-selector';
import TaskTitle from '@/components/task/task-title';
import { Watchers } from '@/components/task/watchers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useArchivedTaskMutation, useDeleteTaskMutation, useTaskByIdQuery, useWatchTaskMutation } from '@/hooks/use-task';
import { useAuth } from '@/provider/auth-context';
import type { Project, Task } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { Eye, EyeOff } from 'lucide-react';
import React from 'react';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { any } from 'zod';
import { format } from "date-fns";
import { AlertCircle, Calendar, CheckCircle, Clock } from "lucide-react";
import { ClientDate } from '@/components/client-date';



export function meta({}: Route.MetaArgs) {
  return [
    { title: "PMT- Task Detail" },
    { name: "description", content: "Welcome Ashkam Energy Pvt Ltd!" },
  ];
}



const TaskDetails = () => {
    const { user } = useAuth();
    const { taskId, projectId, workspaceId } = useParams<{
        taskId: string;
        projectId: string;
        workspaceId: string;
    }>();

    const navigate = useNavigate();


    const { data, isLoading } = useTaskByIdQuery(taskId!) as {
        data: {
            task: Task;
            project: Project;
        };
        isLoading: boolean;
    };


    const { mutate: watchTask, isPending: isWatching } = useWatchTaskMutation();

    const { mutate: archived, isPending: isArchived } = useArchivedTaskMutation();

    const { mutate: deleteTask, isPending: isDeleting } = useDeleteTaskMutation();



    if (isLoading) {
        return (
            <div>
                <Loader />
            </div>
        );
    }


    if (!data) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-2xl font-bold">Task not found</div>
            </div>
        );
    }


    const { task, project } = data;
    const isUserWatching = task?.watchers?.some(
        (watcher) => watcher._id.toString() === user?._id.toString()
    );



    const goBack = () => navigate(-1);


    const members = task?.assignees || [];


    const handleWatchTask = () => { 
        watchTask(
            { taskId: task._id },
            {
                onSuccess: () => { 
                    toast.success("Task watched");
                },
                onError: () => {
                    toast.error("Failed to watch task");
                },
            },
        );
    };


    const handleArchivedTask = () => { 
        archived(
            { taskId: task._id },
            {
                onSuccess: () => { 
                    toast.success("Task archived");
                },
                onError: () => {
                    toast.error("Failed to archived task");
                },
            },
        );
    };


    const handleDeleteTask = () => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;

        deleteTask(
            { taskId: task._id },
            {
                onSuccess: () => {
                    toast.success("Task deleted successfully");
                    navigate(`/workspaces/${workspaceId}/projects/${projectId}`);
                },
                onError: () => {
                    toast.error("Failed to delete task");
                },
            }
        );
    };



    return (
        <div className="container mx-auto p-0 py-4 md:px-4">
            <div className="flex flex-col md:flex-row items-center justify-between mb-6">
                <div className="flex flex-col md:flex-row md:items-center">
                    <BackButton />


                    <h1 className="text-xl md:text-2xl font-bold">{task.title}</h1>
                    {task.isArchived && <Badge className="ml-2" variant={"outline"}>Archived</Badge>}
                </div>

                <div className="flex space-x-2 mt-4 md:mt-0">
                    <Button
                        variant={"outline"}
                        size="sm"
                        onClick={handleWatchTask}
                        className='w-fit'
                        disabled={isWatching}
                    >
                        {
                            isWatching ? (
                                <>
                                    <EyeOff className="mr-2 size-4"/>
                                    Unwatch
                                </>
                            ) : (
                                    <>
                                        <Eye className="mr-2 size-4"/>
                                        Watch
                                    </>
                            )
                        }
                    </Button>

                    <Button
                        variant={"outline"}
                        size="sm"
                        onClick={handleArchivedTask}
                        className='w-fit'
                        disabled={isArchived}
                    >
                        {task.isArchived ? "Unarchive" : "Archive"}
                    </Button>
                </div>
            </div>

{/* -------------------------------This is mother container which contain both left and right card------------------------- */}
            <div className="flex flex-col lg:flex-row lg:items-start gap-6 w-full">

{/* --------------------------------------This container contain the left CARD--------------------------------------------------                 */}
                <div className="flex-1 flex flex-col">

{/* ----------------------------------Left container------------------------------------------------------------------- */}
                    <div className="bg-card rounded-lg p-6 shadow-sm mb-6">
                        <div className="flex flex-col md:flex-row justify-between items-start mb-4">

                            <div>
                                <Badge
                                    variant={
                                        task.priority === "High"
                                            ? "destructive"
                                            : task.priority === "Medium"
                                                ? "default"
                                                : "outline"
                                    }
                                    className='mb-2 capitalize'
                                >
                                    {task.priority} Priority
                                </Badge>
                                
                                <TaskTitle title={task.title} taskId={task._id} />
                                
                                <div className="text-sm md:text-base text-muted-foreground">
                                    Created at: {" "}
                                    {
                                        formatDistanceToNow(new Date(task.createdAt), {
                                            addSuffix: true,
                                        })
                                    }
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mt-4 md:mt-0">
                                <TaskStatusSelector status={task.status} taskId={task._id} />
                                

                                {/* <Button
                                    variant={"destructive"}
                                    size="sm"
                                    onClick={() => { }}
                                    className="hidden md:block"
                                >
                                    Delete Task
                                </Button> */}

                                <Button
                                    variant={"destructive"}
                                    size="sm"
                                    onClick={handleDeleteTask}
                                    className="hidden md:block"
                                    disabled={isDeleting}
                                >
                                    {isDeleting ? "Deleting..." : "Delete Task"}
                                </Button>
                            </div>
                        </div>

                        <div className="mb-6">
                            <h3 className="text-sm font-medium text-muted-foreground mb-0">
                                Description
                            </h3>

                            <TaskDescription description={task.description || ""} taskId={task._id} />
                        </div>

                        <div className='flex flex-row justify-between items-start p-2'>
                            {/* Start Date */}
                            <div className='mb-6'>
                                <h3 className="text-sm text-green-400 font-medium mb-0">
                                    Start Date
                                </h3>
                                <div className="p-2 text-xs text-muted-foreground">
                                    {task.startDate && (
                                        <div className="flex items-center">
                                            <Calendar className="size-3 mr-1" />
                                            {/* {format(new Date(task.startDate), "MMM d, yyyy")} */}
                                            <ClientDate value={task.startDate} type='absolute' />
                                        </div>
                                    )}
                                </div>
                            </div>
                            

                            {/* Due Date */}
                            <div className='mb-6'>
                                <h3 className="text-sm text-red-400 font-medium mb-0">
                                    Due Date
                                </h3>
                            <div className="p-2 text-xs text-muted-foreground">
                                    {task.dueDate && (
                                            <div className="flex items-center">
                                                <Calendar className="size-3 mr-1" />
                                            {/* {format(new Date(task.dueDate), "MMM d, yyyy")} */}
                                            <ClientDate value={task.dueDate} type="absolute" />
                                            </div>
                                        )}
                                </div> 
                            </div>
                        </div>


                        <TaskAssigneesSelector
                            task={task}
                            assignees={task.assignees}
                            projectMembers={project.members as any}
                        />

                        <TaskPrioritySelector
                            priority={task.priority}
                            taskId={task._id}
                        />

                        <SubTaskDetails subTasks={task.subtasks || []} taskId={task._id} />
                    </div>


                    <CommentSection taskId={task._id} members={project.members as any} />
                </div>


                {/* right side activities display */}
                    <div className="w-full lg:w-[350px]">
                        <Watchers watchers={task.watchers || []} />

                        <TaskActivity resourceId={task._id} />
                    </div>
            </div>
        </div>
    )
}

export default TaskDetails;