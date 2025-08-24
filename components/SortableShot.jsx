"use client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";

export function SortableShot({ shot }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: shot.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="w-48 h-32 rounded-2xl shadow-md bg-white overflow-hidden border border-gray-200 cursor-grab"
    >
      <img
        src={shot.thumbnail}
        alt={shot.title}
        className="w-full h-20 object-cover"
      />
      <div className="p-2 text-sm font-medium text-gray-700 truncate">
        {shot.title}
      </div>
    </motion.div>
  );
}
