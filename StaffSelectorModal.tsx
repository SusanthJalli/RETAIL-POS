import { motion } from "framer-motion";
import { STAFF_LIST } from "../../types/constants";

interface StaffSelectorModalProps {
  setStaff: (staff: string) => void;
  setShowStaff: (show: boolean) => void;
}

export default function StaffSelectorModal({
  setStaff,
  setShowStaff,
}: StaffSelectorModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 30 }}
        transition={{ type: "spring", stiffness: 240, damping: 24 }}
        className="bg-white/90 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 w-full max-w-[520px] shadow-2xl border border-white/30"
      >
        <h2 className="text-2xl font-bold text-center mb-6">Select Staff Member</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {STAFF_LIST.map((member) => (
            <button
              key={member.id}
              className="
                flex flex-col items-center justify-center p-5 sm:p-6
                bg-white/50 hover:bg-white/70 border border-white/40
                rounded-2xl transition-all duration-200
                hover:shadow-lg hover:scale-[1.03] active:scale-95
                text-center
              "
              onClick={() => {
                setStaff(`${member.name} (${member.id})`);
                setShowStaff(false);
              }}
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-blue-400 to-sky-500 flex items-center justify-center text-white text-xl sm:text-2xl font-bold mb-3">
                {member.name.charAt(0)}
              </div>
              <span className="font-semibold text-lg">{member.name}</span>
              <span className="text-sm text-slate-600 mt-1">{member.id}</span>
            </button>
          ))}
        </div>

        <button
          className="mt-8 w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-3.5 rounded-full text-lg font-medium transition"
          onClick={() => setShowStaff(false)}
        >
          Cancel
        </button>
      </motion.div>
    </div>
  );
}