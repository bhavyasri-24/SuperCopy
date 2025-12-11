import React, { useState, useEffect } from 'react';

function App() {
  const [previousText, setPreviousText] = useState("");
  const [currentText, setCurrentText] = useState("");

  const appendText = (text) => {
    const newClipboardText = previousText ? `${previousText} ${currentText}` : currentText;

    localStorage.setItem('smartcopy-last-text', newClipboardText);

    window.electronAPI.append({
      base: previousText,
      addition: currentText
    });
  };

  const replaceText = () => {
    const newClipboardText = currentText;
    localStorage.setItem('smartcopy-last-text', newClipboardText);
    window.electronAPI.replace(currentText);
  };

  useEffect(() => {
    const lastKnownCurrent = localStorage.getItem('smartcopy-last-text');
    if (lastKnownCurrent) {
      setPreviousText(lastKnownCurrent);
    }
    window.electronAPI.onNewCopy((newlyCopiedText) => {
      localStorage.setItem('smartcopy-last-text', newlyCopiedText);
      setCurrentText(newlyCopiedText);
    }); 
  }, []);

  return (
    <div className="bg-gray-100 dark:bg-gray-900 font-sans text-gray-800 dark:text-gray-200 flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 space-y-2">
        <h1 className="text-2xl font-bold text-center text-gray-800 dark:text-white">
          SmartCopy
        </h1>

        <div className="space-y-2">
          <div>
            <label className="text-sm font-semibold text-gray-600 dark:text-gray-400">
              Previous
            </label>
            <div className="mt-1 w-full p-3 h-20 overflow-y-auto bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600 break-words">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {previousText || "Nothing copied yet"}
              </p>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600 dark:text-gray-400">
              Current
            </label>
            <div className="mt-1 w-full p-3 h-20 overflow-y-auto bg-gray-100 dark:bg-gray-900 rounded-md border border-gray-300 dark:border-gray-600 break-words">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {currentText || "Nothing yet"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center mt-5 space-x-4">
          <button
            onClick={appendText}
            className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75 transition-transform transform hover:scale-105"
          >
            Append
          </button>

          <button
            onClick={replaceText}
            className="w-full bg-amber-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-75 transition-transform transform hover:scale-105"
          >
            Replace
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
