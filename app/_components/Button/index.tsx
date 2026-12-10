export const Button = ({ children, onClick }: { children: React.ReactNode; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void }) => {
  return (<button
    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
    onClick={(e) => {
      onClick(e);
    }}
  >
    Ask
  </button>)
}