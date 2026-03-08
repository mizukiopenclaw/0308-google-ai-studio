import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, Shuffle, Grid, Download } from 'lucide-react';
import { motion } from 'motion/react';
import Papa from 'papaparse';

interface TeamGroupingProps {
  names: string[];
}

const COLORS = [
  "bg-red-50 border-red-100 text-red-900",
  "bg-orange-50 border-orange-100 text-orange-900",
  "bg-amber-50 border-amber-100 text-amber-900",
  "bg-yellow-50 border-yellow-100 text-yellow-900",
  "bg-lime-50 border-lime-100 text-lime-900",
  "bg-green-50 border-green-100 text-green-900",
  "bg-emerald-50 border-emerald-100 text-emerald-900",
  "bg-teal-50 border-teal-100 text-teal-900",
  "bg-cyan-50 border-cyan-100 text-cyan-900",
  "bg-sky-50 border-sky-100 text-sky-900",
  "bg-blue-50 border-blue-100 text-blue-900",
  "bg-indigo-50 border-indigo-100 text-indigo-900",
  "bg-violet-50 border-violet-100 text-violet-900",
  "bg-purple-50 border-purple-100 text-purple-900",
  "bg-fuchsia-50 border-fuchsia-100 text-fuchsia-900",
  "bg-pink-50 border-pink-100 text-pink-900",
  "bg-rose-50 border-rose-100 text-rose-900",
];

export function TeamGrouping({ names }: TeamGroupingProps) {
  const [groupSize, setGroupSize] = useState(4);
  const [groups, setGroups] = useState<string[][]>([]);

  const handleGenerateGroups = () => {
    // Fisher-Yates Shuffle
    const shuffled = [...names];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Chunking
    const size = Math.max(1, groupSize);
    const newGroups: string[][] = [];
    for (let i = 0; i < shuffled.length; i += size) {
      newGroups.push(shuffled.slice(i, i + size));
    }
    setGroups(newGroups);
  };

  const handleDownloadCSV = () => {
    if (groups.length === 0) return;

    const csvData: any[] = [];
    groups.forEach((group, index) => {
      group.forEach(member => {
        csvData.push({
          "Group Number": index + 1,
          "Member Name": member
        });
      });
    });

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'team_groups.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5" />
            Grouping Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-end gap-4">
          <div className="w-full sm:w-auto flex-1 max-w-xs space-y-2">
            <Label htmlFor="groupSize">People per Group</Label>
            <Input
              id="groupSize"
              type="number"
              min="2"
              max={names.length}
              value={groupSize}
              onChange={(e) => setGroupSize(parseInt(e.target.value) || 2)}
            />
          </div>
          <Button onClick={handleGenerateGroups} className="w-full sm:w-auto gap-2">
            <Shuffle className="h-4 w-4" /> Generate Teams
          </Button>
          {groups.length > 0 && (
            <Button onClick={handleDownloadCSV} variant="outline" className="w-full sm:w-auto gap-2">
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          )}
          <div className="text-sm text-slate-500 pb-3 ml-auto">
            Total People: {names.length}
          </div>
        </CardContent>
      </Card>

      {groups.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {groups.map((group, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={`h-full hover:shadow-md transition-shadow border ${COLORS[index % COLORS.length].split(' ')[1]}`}>
                <CardHeader className={`pb-3 border-b ${COLORS[index % COLORS.length]}`}>
                  <CardTitle className={`text-base font-medium flex justify-between items-center ${COLORS[index % COLORS.length].split(' ')[2]}`}>
                    <span>Group {index + 1}</span>
                    <span className="text-xs font-normal bg-white/50 px-2 py-1 rounded-full border border-black/5">
                      {group.length} members
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-2">
                    {group.map((member, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                        <div className={`h-1.5 w-1.5 rounded-full ${COLORS[index % COLORS.length].replace('bg-', 'bg-').replace('-50', '-400')}`} />
                        {member}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
      
      {groups.length === 0 && (
        <div className="text-center py-20 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
          <Grid className="h-12 w-12 mx-auto mb-4 opacity-20" />
          <p>Set the group size and click "Generate Teams" to start.</p>
        </div>
      )}
    </div>
  );
}

function Settings2({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M20 7h-9" />
      <path d="M14 17H5" />
      <circle cx="17" cy="17" r="3" />
      <circle cx="7" cy="7" r="3" />
    </svg>
  )
}
