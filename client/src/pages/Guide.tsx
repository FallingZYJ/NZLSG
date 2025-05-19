import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";

export default function Guide() {
  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2">NZLSG Citation Guide</h1>
        <p className="text-secondary">Learn how to properly format citations according to the New Zealand Law Style Guide</p>
      </div>

      {/* External Guide Link */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Official NZLSG Guide</CardTitle>
          <CardDescription>
            Access the complete New Zealand Law Style Guide for comprehensive citation rules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-4">
            The New Zealand Law Style Guide (NZLSG) provides rules and conventions for citing legal materials in New Zealand.
            For the most authoritative and complete guidance, refer to the official guide.
          </p>
          <a 
            href="https://lawfoundation.org.nz/style-guide2019/index.html" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center text-accent hover:underline"
          >
            Open Official NZLSG Guide <ExternalLink className="ml-1 h-4 w-4" />
          </a>
        </CardContent>
      </Card>

      {/* Citation Guide Tabs */}
      <Tabs defaultValue="cases">
        <TabsList className="grid grid-cols-2 md:grid-cols-5 mb-6">
          <TabsTrigger value="cases">Cases</TabsTrigger>
          <TabsTrigger value="legislation">Legislation</TabsTrigger>
          <TabsTrigger value="journals">Journals</TabsTrigger>
          <TabsTrigger value="books">Books</TabsTrigger>
          <TabsTrigger value="web">Web Sources</TabsTrigger>
        </TabsList>
        
        <TabsContent value="cases">
          <Card>
            <CardHeader>
              <CardTitle>Case Citations</CardTitle>
              <CardDescription>How to properly cite legal cases</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">Basic Format</h3>
                <div className="bg-neutral p-4 rounded-md font-serif mb-2">
                  <p><em>Party A v Party B</em> [Year] Court Case-Number, [Year] Volume Report-Series Starting-Page.</p>
                </div>
                <p className="text-sm text-secondary">
                  Case names should be italicized. Include the neutral citation first (court identifier and case number), 
                  followed by any report series citation.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Examples</h3>
                <div className="space-y-3">
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p><em>Brooker v Police</em> [2007] NZSC 30, [2007] 3 NZLR 91.</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p><em>Zaoui v Attorney-General</em> (No 2) [2005] 1 NZLR 690 (SC).</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p><em>R v Hines</em> [1997] 3 NZLR 529 (CA).</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Court Abbreviations</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Supreme Court: NZSC</li>
                  <li>Court of Appeal: NZCA</li>
                  <li>High Court: NZHC</li>
                  <li>District Court: NZDC</li>
                  <li>Family Court: NZFC</li>
                  <li>Environment Court: NZEnvC</li>
                  <li>Employment Court: NZEmpC</li>
                  <li>Māori Land Court: NZMLC</li>
                  <li>Waitangi Tribunal: NZWT</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="legislation">
          <Card>
            <CardHeader>
              <CardTitle>Legislation Citations</CardTitle>
              <CardDescription>How to cite acts, bills, and regulations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">Basic Format</h3>
                <div className="bg-neutral p-4 rounded-md font-serif mb-2">
                  <p>Title Act Year, s Section-Number.</p>
                </div>
                <p className="text-sm text-secondary">
                  Include the full title of the Act followed by the year of enactment. When referring to specific sections,
                  use "s" for section, "ss" for multiple sections, and "pt" for part.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Examples</h3>
                <div className="space-y-3">
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>Resource Management Act 1991, s 5.</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>New Zealand Bill of Rights Act 1990, ss 8-11.</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>Companies Act 1993, pt 6.</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Regulations</h3>
                <div className="bg-neutral p-3 rounded-md font-serif mb-2">
                  <p>Resource Management (National Environmental Standards for Freshwater) Regulations 2020.</p>
                </div>
                <p className="text-sm text-secondary">
                  For regulations, include the full title followed by the year. If referring to a specific regulation,
                  use "reg" followed by the number.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="journals">
          <Card>
            <CardHeader>
              <CardTitle>Journal Citations</CardTitle>
              <CardDescription>How to cite journal articles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">Basic Format</h3>
                <div className="bg-neutral p-4 rounded-md font-serif mb-2">
                  <p>Author "Title" (Year) Volume Journal-Name Starting-Page.</p>
                </div>
                <p className="text-sm text-secondary">
                  Journal article titles should be in quotation marks. Include the volume number if applicable.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Examples</h3>
                <div className="space-y-3">
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>John Burrows "Statutory Interpretation in New Zealand" (2003) 33 VUWLR 197.</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>Elizabeth Toomey "The Enforcement of Building Warranties in New Zealand" (2006) 12 NZBLQ 82.</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>Kate Tokeley "Consumer Law and Paternalism: A Framework for Policy Decision-making" in Christian Twigg-Flesner and others (eds) <em>The Yearbook of Consumer Law 2007</em> (Ashgate, Aldershot, 2007) 197.</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Common Journal Abbreviations</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>New Zealand Law Review: NZLR</li>
                  <li>Victoria University of Wellington Law Review: VUWLR</li>
                  <li>New Zealand Universities Law Review: NZULR</li>
                  <li>Canterbury Law Review: CanterLawRw</li>
                  <li>Otago Law Review: OtaLawRw</li>
                  <li>Waikato Law Review: WkoLawRw</li>
                  <li>New Zealand Business Law Quarterly: NZBLQ</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="books">
          <Card>
            <CardHeader>
              <CardTitle>Book Citations</CardTitle>
              <CardDescription>How to cite books and book chapters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">Basic Format</h3>
                <div className="bg-neutral p-4 rounded-md font-serif mb-2">
                  <p>Author <em>Title</em> (Edition, Publisher, City, Year) at Page.</p>
                </div>
                <p className="text-sm text-secondary">
                  Book titles should be italicized. Include the edition number if it's not the first edition.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Examples</h3>
                <div className="space-y-3">
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>Andrew Butler and Petra Butler <em>The New Zealand Bill of Rights Act: A Commentary</em> (2nd ed, LexisNexis, Wellington, 2015) at 121.</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>Philip A Joseph <em>Constitutional and Administrative Law in New Zealand</em> (4th ed, Thomson Reuters, Wellington, 2014) at 631.</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>Mai Chen <em>Public Law Toolbox</em> (2nd ed, LexisNexis, Wellington, 2014).</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Book Chapters</h3>
                <div className="bg-neutral p-3 rounded-md font-serif mb-2">
                  <p>John Burrows "The Changing Approach to the Interpretation of Statutes" in David Carter and Matthew Palmer (eds) <em>Roles and Perspectives in the Law: Essays in Honour of Sir Ivor Richardson</em> (Victoria University Press, Wellington, 2002) 981 at 985.</p>
                </div>
                <p className="text-sm text-secondary">
                  For chapters in edited books, include the chapter title in quotation marks, followed by "in", editor names,
                  "(eds)", book title in italics, and publication details.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="web">
          <Card>
            <CardHeader>
              <CardTitle>Web Source Citations</CardTitle>
              <CardDescription>How to cite online resources</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">Basic Format</h3>
                <div className="bg-neutral p-4 rounded-md font-serif mb-2">
                  <p>Author "Title" Website (Date) &lt;URL&gt; [accessed Day Month Year].</p>
                </div>
                <p className="text-sm text-secondary">
                  Include the author (if known), title in quotation marks, website name, publication date, URL in angle brackets, 
                  and the access date.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Examples</h3>
                <div className="space-y-3">
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>Ministry of Justice "Family Court Reforms" Ministry of Justice (6 April 2020) &lt;www.justice.govt.nz/family/about/reform&gt; [accessed 10 June 2020].</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>New Zealand Law Society "The New Zealand System of Government" New Zealand Law Society &lt;www.lawsociety.org.nz/for-the-public/government-in-nz&gt; [accessed 15 May 2020].</p>
                  </div>
                  <div className="bg-neutral p-3 rounded-md font-serif">
                    <p>Geoff McLay "Accident Compensation: A Distinctively New Zealand History" Te Ara - the Encyclopedia of New Zealand (updated 20 June 2012) &lt;www.teara.govt.nz/en/accident-compensation&gt; [accessed 10 March 2020].</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-2">Web Documents and Reports</h3>
                <div className="bg-neutral p-3 rounded-md font-serif mb-2">
                  <p>Law Commission <em>Review of the Search and Surveillance Act 2012</em> (NZLC IP40, 2016) at [3.12] &lt;www.lawcom.govt.nz&gt;.</p>
                </div>
                <p className="text-sm text-secondary">
                  For official documents and reports available online, cite them as you would the print version,
                  with the URL in angle brackets at the end.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
