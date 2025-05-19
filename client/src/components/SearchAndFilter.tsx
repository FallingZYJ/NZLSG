import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ReferenceType } from "@shared/schema";

interface SearchAndFilterProps {
  onSearch?: (query: string) => void;
  onFilterChange?: (type: string) => void;
  searchValue?: string;
  typeValue?: string;
}

export default function SearchAndFilter({ 
  onSearch, 
  onFilterChange,
  searchValue = "",
  typeValue = ""
}: SearchAndFilterProps) {
  const [query, setQuery] = useState(searchValue);
  const [type, setType] = useState(typeValue);

  // Update local state when props change
  useEffect(() => {
    setQuery(searchValue);
  }, [searchValue]);

  useEffect(() => {
    setType(typeValue);
  }, [typeValue]);

  const handleSearch = () => {
    if (onSearch) {
      onSearch(query);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleTypeChange = (value: string) => {
    setType(value);
    if (onFilterChange) {
      onFilterChange(value);
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-grow">
            <Input
              type="text"
              placeholder="Search references..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="pl-10"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary h-4 w-4" />
          </div>
          <Select value={type} onValueChange={handleTypeChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value={ReferenceType.CASE}>Cases</SelectItem>
              <SelectItem value={ReferenceType.LEGISLATION}>Legislation</SelectItem>
              <SelectItem value={ReferenceType.JOURNAL}>Journals</SelectItem>
              <SelectItem value={ReferenceType.BOOK}>Books</SelectItem>
              <SelectItem value={ReferenceType.WEB}>Web Sources</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleSearch}>
            <Filter className="mr-2 h-4 w-4" />Apply
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
