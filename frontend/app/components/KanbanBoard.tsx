"use client";

import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";
import axios from "axios";

export default function KanbanBoard({
  task,
  refresh,
}: any) {

  const columns = {
    todo: task.steps?.filter((s:any)=>s.status==="todo"),
    progress: task.steps?.filter((s:any)=>s.status==="progress"),
    done: task.steps?.filter((s:any)=>s.status==="done"),
  };

  const updateStatus = async (
    stepId: string,
    status: string
  ) => {

    const token = localStorage.getItem("token");

    await axios.patch(
      `http://localhost:5000/api/tasks/${task._id}/steps/${stepId}/status`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    refresh();
  };

  const onDragEnd = (result:any) => {
    if (!result.destination) return;

    updateStatus(
      result.draggableId,
      result.destination.droppableId
    );
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-3 gap-6">

        {Object.entries(columns).map(
          ([columnId, steps]:any) => (

            <Droppable
              droppableId={columnId}
              key={columnId}
            >
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="bg-gray-100 p-4 rounded-xl min-h-[400px]"
                >
                  <h3 className="font-bold mb-4 capitalize">
                    {columnId}
                  </h3>

                  {steps?.map((step:any,index:number)=>(
                    <Draggable
                      draggableId={step._id}
                      index={index}
                      key={step._id}
                    >
                      {(provided)=>(
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className="bg-white p-4 rounded-lg shadow mb-3"
                        >
                          {step.title}

                          {step.feedback && (
                            <p className="text-red-500 text-sm mt-2">
                              👨‍🏫 {step.feedback}
                            </p>
                          )}
                        </div>
                      )}
                    </Draggable>
                  ))}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}