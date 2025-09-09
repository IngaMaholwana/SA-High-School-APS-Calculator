import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Plus, GraduationCap, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface Subject {
  id: string;
  name: string;
  percentage: number;
}

// South African APS conversion - percentage to points
const getAPSPoints = (percentage: number): number => {
  if (percentage >= 80) return 7;
  if (percentage >= 70) return 6;
  if (percentage >= 60) return 5;
  if (percentage >= 50) return 4;
  if (percentage >= 40) return 3;
  if (percentage >= 30) return 2;
  return 1;
};

const getGradeSymbol = (percentage: number): string => {
  if (percentage >= 80) return "A (7)";
  if (percentage >= 70) return "B (6)";
  if (percentage >= 60) return "C (5)";
  if (percentage >= 50) return "D (4)";
  if (percentage >= 40) return "E (3)";
  if (percentage >= 30) return "F (2)";
  return "G (1)";
};

const saHighSchoolSubjects = [
  // Languages
  "English Home Language",
  "English First Additional Language",
  "Afrikaans Home Language", 
  "Afrikaans First Additional Language",
  "isiZulu Home Language",
  "isiZulu First Additional Language",
  "isiXhosa Home Language",
  "isiXhosa First Additional Language",
  "Sesotho Home Language",
  "Sesotho First Additional Language",
  // Mathematics
  "Mathematics",
  "Mathematical Literacy",
  // Compulsory
  "Life Orientation",
  // Sciences
  "Physical Sciences",
  "Life Sciences",
  "Agricultural Sciences",
  // Commerce
  "Accounting",
  "Business Studies",
  "Economics",
  // Humanities
  "Geography",
  "History",
  "Tourism",
  // Technology
  "Information Technology",
  "Computer Applications Technology",
  "Engineering Graphics and Design",
  "Civil Technology",
  "Electrical Technology",
  "Mechanical Technology",
  // Arts
  "Visual Arts",
  "Dramatic Arts",
  "Music",
  "Dance Studies",
  // Other
  "Consumer Studies",
  "Hospitality Studies"
];

export const GpaCalculator = () => {
  const [studentName, setStudentName] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([
    { id: "1", name: "", percentage: 0 },
    { id: "2", name: "", percentage: 0 },
    { id: "3", name: "", percentage: 0 },
    { id: "4", name: "", percentage: 0 },
    { id: "5", name: "", percentage: 0 },
    { id: "6", name: "", percentage: 0 },
    { id: "7", name: "", percentage: 0 }
  ]);

  const addSubject = useCallback(() => {
    if (subjects.length < 8) {
      const newSubject: Subject = {
        id: Date.now().toString(),
        name: "",
        percentage: 0
      };
      setSubjects(prev => [...prev, newSubject]);
    }
  }, [subjects.length]);

  const removeSubject = useCallback((id: string) => {
    setSubjects(prev => prev.filter(subject => subject.id !== id));
  }, []);

  const updateSubject = useCallback((id: string, field: keyof Subject, value: string | number) => {
    setSubjects(prev => prev.map(subject => 
      subject.id === id ? { ...subject, [field]: value } : subject
    ));
  }, []);

  const calculateUniversityAPS = useCallback(() => {
    const validSubjects = subjects.filter(subject => 
      subject.name.trim() && subject.percentage >= 0
    );

    if (validSubjects.length === 0) return 0;

    // Exclude Life Orientation or cap it, take best 6
    const nonLOSubjects = validSubjects.filter(subject => 
      !subject.name.toLowerCase().includes("life orientation")
    );
    
    const apsPoints = nonLOSubjects.map(subject => getAPSPoints(subject.percentage));
    const sortedPoints = apsPoints.sort((a, b) => b - a);
    
    return sortedPoints.slice(0, 6).reduce((sum, points) => sum + points, 0);
  }, [subjects]);

  const calculateTechnikonAPS = useCallback(() => {
    const validSubjects = subjects.filter(subject => 
      subject.name.trim() && subject.percentage >= 0
    );

    if (validSubjects.length === 0) return 0;

    let totalAPS = 0;
    validSubjects.forEach(subject => {
      const points = getAPSPoints(subject.percentage);
      // Cap Life Orientation at 1 point for technikon calculation
      if (subject.name.toLowerCase().includes("life orientation")) {
        totalAPS += Math.min(points, 1);
      } else {
        totalAPS += points;
      }
    });

    return totalAPS;
  }, [subjects]);

  const universityAPS = calculateUniversityAPS();
  const technikonAPS = calculateTechnikonAPS();

  const getAPSColor = (aps: number, type: "university" | "technikon") => {
    const threshold = type === "university" ? 30 : 20;
    if (aps >= threshold + 10) return "text-academic-excellence";
    if (aps >= threshold + 5) return "text-academic-blue";
    if (aps >= threshold) return "text-academic-gold";
    return "text-destructive";
  };

  const getAPSDescription = (aps: number, type: "university" | "technikon") => {
    const threshold = type === "university" ? 30 : 20;
    if (aps >= threshold + 10) return "Excellent - Top Universities";
    if (aps >= threshold + 5) return "Good - Most Universities";
    if (aps >= threshold) return "Eligible - Entry Level";
    return "Below Entry Requirements";
  };

  // Check for Mathematics vs Mathematical Literacy conflict
  const hasBothMathSubjects = subjects.some(s => s.name === "Mathematics" && s.name.trim()) && 
                             subjects.some(s => s.name === "Mathematical Literacy" && s.name.trim());

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card className="bg-gradient-academic text-primary-foreground shadow-academic">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold flex items-center justify-center gap-3">
            <GraduationCap className="h-8 w-8" />
            SA High School APS Calculator
          </CardTitle>
          <p className="text-primary-foreground/80">
            Calculate your Admission Point Score for South African universities and technikons
          </p>
        </CardHeader>
      </Card>

      {/* Student Info */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Student Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="student-name">Student Name</Label>
            <Input
              id="student-name"
              placeholder="Enter your name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="text-lg"
            />
          </div>
        </CardContent>
      </Card>

      {/* Warning for Math subjects */}
      {hasBothMathSubjects && (
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="pt-6">
            <p className="text-destructive font-medium">
              ⚠️ You cannot take both Mathematics and Mathematical Literacy. Please choose only one.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Subjects */}
      <Card className="shadow-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Matric Subjects (NSC)</CardTitle>
          <Button 
            onClick={addSubject} 
            size="sm" 
            className="bg-academic-blue hover:bg-academic-blue-light"
            disabled={subjects.length >= 8}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Subject
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Enter your 7 matric subjects. You need: Home Language, First Additional Language, 
            Mathematics OR Mathematical Literacy, Life Orientation, and 3 electives.
          </p>
          
          {subjects.map((subject, index) => (
            <div key={subject.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="md:col-span-2">
                <Label htmlFor={`subject-${subject.id}`}>Subject {index + 1}</Label>
                <Select
                  value={subject.name}
                  onValueChange={(value) => updateSubject(subject.id, "name", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {saHighSchoolSubjects.map((subjectName) => (
                      <SelectItem key={subjectName} value={subjectName}>
                        {subjectName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor={`percentage-${subject.id}`}>Final Mark (%)</Label>
                <Input
                  id={`percentage-${subject.id}`}
                  type="number"
                  min="0"
                  max="100"
                  placeholder="75"
                  value={subject.percentage || ""}
                  onChange={(e) => updateSubject(subject.id, "percentage", parseInt(e.target.value) || 0)}
                />
              </div>
              
              <div className="flex items-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeSubject(subject.id)}
                  disabled={subjects.length <= 4}
                  className="w-full"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Results */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>APS Results</CardTitle>
        </CardHeader>
        <CardContent>
          {studentName && (universityAPS > 0 || technikonAPS > 0) ? (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-semibold mb-2">
                  Student: {studentName}
                </h3>
              </div>
              
              {/* Subject Summary Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Subject</th>
                      <th className="text-center p-2">Final Mark (%)</th>
                      <th className="text-center p-2">Grade</th>
                      <th className="text-center p-2">APS Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects
                      .filter(subject => subject.name.trim() && subject.percentage >= 0)
                      .map((subject) => (
                        <tr key={subject.id} className="border-b">
                          <td className="p-2">{subject.name}</td>
                          <td className="text-center p-2">{subject.percentage}%</td>
                          <td className="text-center p-2">{getGradeSymbol(subject.percentage)}</td>
                          <td className="text-center p-2 font-semibold">
                            {subject.name.toLowerCase().includes("life orientation") && technikonAPS > 0 ? 
                              `${getAPSPoints(subject.percentage)} (${Math.min(getAPSPoints(subject.percentage), 1)} for UoT)` : 
                              getAPSPoints(subject.percentage)
                            }
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Final APS Display */}
              <div className="bg-gradient-subtle p-6 rounded-lg space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="text-center space-y-2">
                    <div className="text-sm text-muted-foreground uppercase tracking-wide">
                      Universities (Best 6 subjects, no LO)
                    </div>
                    <div className="text-4xl font-bold">
                      <span className={cn("text-5xl", getAPSColor(universityAPS, "university"))}>
                        {universityAPS}
                      </span>
                    </div>
                    <div className={cn("text-lg font-semibold", getAPSColor(universityAPS, "university"))}>
                      {getAPSDescription(universityAPS, "university")}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Minimum: 30+ for most degrees
                    </div>
                  </div>
                  
                  <div className="text-center space-y-2">
                    <div className="text-sm text-muted-foreground uppercase tracking-wide">
                      Universities of Technology (All 7, LO max 1)
                    </div>
                    <div className="text-4xl font-bold">
                      <span className={cn("text-5xl", getAPSColor(technikonAPS, "technikon"))}>
                        {technikonAPS}
                      </span>
                    </div>
                    <div className={cn("text-lg font-semibold", getAPSColor(technikonAPS, "technikon"))}>
                      {getAPSDescription(technikonAPS, "technikon")}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Minimum: 20+ for diplomas
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <GraduationCap className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">
                {!studentName ? "Enter your name and " : ""}
                Add your matric subjects with final marks to calculate your APS
              </p>
              <p className="text-sm mt-2">
                APS (Admission Point Score) is used for university and technikon applications in South Africa
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
