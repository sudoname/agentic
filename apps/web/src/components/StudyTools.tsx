'use client';

import { useState } from 'react';
import { fetchPassage, compareTranslations, BibleVerse } from '@/lib/api';

export default function StudyTools() {
  const [activeTab, setActiveTab] = useState<'ai' | 'passage' | 'compare'>('ai');

  // Passage lookup state
  const [passageRef, setPassageRef] = useState('');
  const [passageTranslation, setPassageTranslation] = useState('ASV');
  const [passageResult, setPassageResult] = useState<BibleVerse[] | null>(null);
  const [passageLoading, setPassageLoading] = useState(false);
  const [passageError, setPassageError] = useState<string | null>(null);

  // Translation compare state
  const [compareRef, setCompareRef] = useState('');
  const [selectedTranslations, setSelectedTranslations] = useState<string[]>(['KJV', 'ASV']);
  const [compareResults, setCompareResults] = useState<Record<string, BibleVerse[]> | null>(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  const handleLookupPassage = async () => {
    if (!passageRef.trim()) return;

    setPassageLoading(true);
    setPassageError(null);

    try {
      const response = await fetchPassage(passageRef, passageTranslation);
      setPassageResult(response.data.verses);
    } catch (error) {
      setPassageError(error instanceof Error ? error.message : 'Failed to fetch passage');
      setPassageResult(null);
    } finally {
      setPassageLoading(false);
    }
  };

  const handleCompareTranslations = async () => {
    if (!compareRef.trim() || selectedTranslations.length === 0) return;

    setCompareLoading(true);
    setCompareError(null);

    try {
      const response = await compareTranslations(compareRef, selectedTranslations);
      const results: Record<string, BibleVerse[]> = {};

      Object.entries(response.data).forEach(([translation, data]) => {
        results[translation] = data.verses;
      });

      setCompareResults(results);
    } catch (error) {
      setCompareError(error instanceof Error ? error.message : 'Failed to compare translations');
      setCompareResults(null);
    } finally {
      setCompareLoading(false);
    }
  };

  const toggleTranslation = (translation: string) => {
    setSelectedTranslations((prev) =>
      prev.includes(translation)
        ? prev.filter((t) => t !== translation)
        : [...prev, translation]
    );
  };

  const formatVerseReference = (verse: BibleVerse) => {
    return `${verse.bookCode} ${verse.chapter}:${verse.verse}`;
  };

  return (
    <div className="w-80 bg-discord-darker border-l border-discord-darkest flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-discord-darkest">
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'ai'
              ? 'text-white bg-discord-dark border-b-2 border-discord-accent'
              : 'text-discord-textMuted hover:text-white'
          }`}
        >
          AI Assistant
        </button>
        <button
          onClick={() => setActiveTab('passage')}
          className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'passage'
              ? 'text-white bg-discord-dark border-b-2 border-discord-accent'
              : 'text-discord-textMuted hover:text-white'
          }`}
        >
          Passage
        </button>
        <button
          onClick={() => setActiveTab('compare')}
          className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'compare'
              ? 'text-white bg-discord-dark border-b-2 border-discord-accent'
              : 'text-discord-textMuted hover:text-white'
          }`}
        >
          Compare
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
        {activeTab === 'ai' && (
          <div>
            <h3 className="text-white font-semibold mb-3">AI Study Assistant</h3>
            <p className="text-discord-textMuted text-sm mb-4">
              Ask questions about the Bible, request study plans, or get passage explanations.
            </p>
            <div className="space-y-2">
              <button className="w-full text-left px-3 py-2 bg-discord-gray hover:bg-discord-darkest rounded text-sm text-white transition-colors">
                Generate Study Plan
              </button>
              <button className="w-full text-left px-3 py-2 bg-discord-gray hover:bg-discord-darkest rounded text-sm text-white transition-colors">
                Explain Passage
              </button>
              <button className="w-full text-left px-3 py-2 bg-discord-gray hover:bg-discord-darkest rounded text-sm text-white transition-colors">
                Summarize Discussion
              </button>
            </div>
          </div>
        )}

        {activeTab === 'passage' && (
          <div>
            <h3 className="text-white font-semibold mb-3">Lookup Passage</h3>
            <div className="space-y-3">
              <input
                type="text"
                value={passageRef}
                onChange={(e) => setPassageRef(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLookupPassage()}
                placeholder="e.g., John 3:16"
                className="w-full bg-discord-gray text-discord-text px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-discord-accent placeholder-discord-textMuted text-sm"
              />
              <select
                value={passageTranslation}
                onChange={(e) => setPassageTranslation(e.target.value)}
                className="w-full bg-discord-gray text-discord-text px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-discord-accent text-sm"
              >
                <option value="KJV">KJV</option>
                <option value="ASV">ASV</option>
                <option value="WEB">WEB</option>
              </select>
              <button
                onClick={handleLookupPassage}
                disabled={passageLoading || !passageRef.trim()}
                className="w-full bg-discord-accent hover:bg-blue-600 text-white px-4 py-2 rounded font-semibold transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {passageLoading ? 'Loading...' : 'Lookup'}
              </button>
            </div>

            {/* Results */}
            <div className="mt-4 space-y-2">
              {passageError && (
                <div className="p-3 bg-red-900/20 border border-red-500 rounded text-sm text-red-400">
                  {passageError}
                </div>
              )}

              {passageResult && passageResult.length > 0 ? (
                <div className="space-y-3">
                  {passageResult.map((verse, idx) => (
                    <div key={idx} className="p-3 bg-discord-dark rounded">
                      <div className="text-xs text-discord-accent font-semibold mb-1">
                        {formatVerseReference(verse)}
                      </div>
                      <p className="text-sm text-discord-text leading-relaxed">
                        {verse.text}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                !passageLoading && !passageError && (
                  <div className="p-3 bg-discord-dark rounded text-sm text-discord-textMuted italic">
                    Enter a reference to view the passage
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {activeTab === 'compare' && (
          <div>
            <h3 className="text-white font-semibold mb-3">Compare Translations</h3>
            <div className="space-y-3">
              <input
                type="text"
                value={compareRef}
                onChange={(e) => setCompareRef(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCompareTranslations()}
                placeholder="e.g., John 3:16"
                className="w-full bg-discord-gray text-discord-text px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-discord-accent placeholder-discord-textMuted text-sm"
              />
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedTranslations.includes('KJV')}
                    onChange={() => toggleTranslation('KJV')}
                    className="rounded"
                  />
                  <span>KJV</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedTranslations.includes('ASV')}
                    onChange={() => toggleTranslation('ASV')}
                    className="rounded"
                  />
                  <span>ASV</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedTranslations.includes('WEB')}
                    onChange={() => toggleTranslation('WEB')}
                    className="rounded"
                  />
                  <span>WEB</span>
                </label>
              </div>
              <button
                onClick={handleCompareTranslations}
                disabled={compareLoading || !compareRef.trim() || selectedTranslations.length === 0}
                className="w-full bg-discord-accent hover:bg-blue-600 text-white px-4 py-2 rounded font-semibold transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {compareLoading ? 'Loading...' : 'Compare'}
              </button>
            </div>

            {/* Results */}
            <div className="mt-4 space-y-3">
              {compareError && (
                <div className="p-3 bg-red-900/20 border border-red-500 rounded text-sm text-red-400">
                  {compareError}
                </div>
              )}

              {compareResults ? (
                Object.entries(compareResults).map(([translation, verses]) => (
                  <div key={translation} className="space-y-2">
                    <div className="text-xs font-semibold text-discord-accent uppercase tracking-wide">
                      {translation}
                    </div>
                    {verses.length > 0 ? (
                      verses.map((verse, idx) => (
                        <div key={idx} className="p-3 bg-discord-dark rounded">
                          <div className="text-xs text-discord-textMuted mb-1">
                            {formatVerseReference(verse)}
                          </div>
                          <p className="text-sm text-discord-text leading-relaxed">
                            {verse.text}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 bg-discord-dark rounded text-sm text-discord-textMuted italic">
                        No verses found
                      </div>
                    )}
                  </div>
                ))
              ) : (
                !compareLoading && !compareError && (
                  <div className="p-3 bg-discord-dark rounded text-sm text-discord-textMuted italic">
                    Select translations and enter a reference to compare
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
