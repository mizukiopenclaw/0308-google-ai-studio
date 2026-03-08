import React, { useState, useMemo } from 'react';
import Papa from 'papaparse';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileText, Users, Play, Trash2, AlertCircle } from 'lucide-react';

interface DataInputProps {
  onDataLoaded: (names: string[]) => void;
}

const MOCK_NAMES = [
  "Alice Johnson", "Bob Smith", "Charlie Brown", "David Lee", "Eva Green",
  "Frank White", "Grace Hall", "Henry Ford", "Ivy Wilson", "Jack Black",
  "Kelly King", "Liam Scott", "Mia Young", "Noah Adams", "Olivia Hill",
  "Peter Parker", "Quinn Rose", "Ryan Gosling", "Sarah Connor", "Tom Cruise"
];

export function DataInput({ onDataLoaded }: DataInputProps) {
  const [textInput, setTextInput] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawNames, setRawNames] = useState<string[]>([]);

  // Calculate duplicates and stats
  const { uniqueNames, duplicates, hasDuplicates } = useMemo(() => {
    const counts: Record<string, number> = {};
    rawNames.forEach(name => {
      counts[name] = (counts[name] || 0) + 1;
    });
    
    const duplicates = Object.keys(counts).filter(name => counts[name] > 1);
    const uniqueNames = Array.from(new Set(rawNames));
    
    return {
      uniqueNames,
      duplicates,
      hasDuplicates: duplicates.length > 0
    };
  }, [rawNames]);

  const processNames = (names: string[]) => {
    setRawNames(names);
    setTextInput(names.join('\n'));
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setTextInput(val);
    const names = val.split('\n').map(n => n.trim()).filter(n => n.length > 0);
    setRawNames(names);
    setFileName(null);
  };

  const handleLoadMockData = () => {
    processNames(MOCK_NAMES);
    setFileName("Example Data");
  };

  const handleRemoveDuplicates = () => {
    processNames(uniqueNames);
  };

  const handleConfirm = () => {
    if (rawNames.length > 0) {
      onDataLoaded(rawNames);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      Papa.parse(file, {
        complete: (results) => {
          const names: string[] = [];
          results.data.forEach((row: any) => {
            if (Array.isArray(row)) {
              const name = row.find(cell => typeof cell === 'string' && cell.trim().length > 0);
              if (name) names.push(name.trim());
            } else if (typeof row === 'object') {
                const values = Object.values(row) as string[];
                if (values.length > 0 && values[0]) names.push(values[0].trim());
            }
          });
          
          if (names.length > 0) {
            processNames(names);
          }
        },
        header: false
      });
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto mt-10">
      <div className="flex justify-end">
        <Button variant="outline" onClick={handleLoadMockData} className="gap-2">
          <Play className="h-4 w-4" /> Load Example Data
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              Paste Names
            </CardTitle>
            <CardDescription>
              Paste a list of names, one per line.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Alice&#10;Bob&#10;Charlie&#10;David"
              className="min-h-[200px] font-mono"
              value={textInput}
              onChange={handleTextChange}
            />
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-indigo-600" />
              Upload CSV
            </CardTitle>
            <CardDescription>
              Upload a CSV file containing the names.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex flex-col justify-between h-[calc(100%-88px)]">
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer relative flex-1">
              <Input
                type="file"
                accept=".csv,.txt"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleFileUpload}
              />
              <Users className="h-10 w-10 text-slate-400 mb-2" />
              <p className="text-sm font-medium text-slate-900">
                {fileName ? fileName : "Click to upload or drag and drop"}
              </p>
              <p className="text-xs text-slate-500 mt-1">CSV or Text files</p>
            </div>
            {fileName && (
               <p className="text-center text-sm text-green-600 font-medium mt-2">
                 File loaded! Check preview below.
               </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Preview Section */}
      {rawNames.length > 0 && (
        <Card className="border-indigo-100 bg-indigo-50/30">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-600" />
                Data Preview
                <span className="ml-2 text-sm font-normal text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                  {rawNames.length} names found
                </span>
              </CardTitle>
              {hasDuplicates && (
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={handleRemoveDuplicates}
                  className="gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove {duplicates.length} Duplicates
                </Button>
              )}
            </div>
            <CardDescription>
              Review your list before proceeding. 
              {hasDuplicates ? (
                <span className="text-red-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" /> Duplicate names detected!
                </span>
              ) : (
                " Looks good!"
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-white rounded-md border border-slate-200 p-4 max-h-[200px] overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {rawNames.map((name, i) => {
                const isDuplicate = duplicates.includes(name);
                return (
                  <div 
                    key={i} 
                    className={`text-sm px-2 py-1 rounded truncate flex items-center gap-1 ${
                      isDuplicate 
                        ? "bg-red-50 text-red-700 border border-red-100 font-medium" 
                        : "bg-slate-50 text-slate-700"
                    }`}
                  >
                    {isDuplicate && <AlertCircle className="h-3 w-3 shrink-0" />}
                    {name}
                  </div>
                );
              })}
            </div>
            
            <div className="mt-6 flex justify-end">
              <Button size="lg" onClick={handleConfirm} className="w-full sm:w-auto px-8 bg-indigo-600 hover:bg-indigo-700">
                Confirm & Start
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
