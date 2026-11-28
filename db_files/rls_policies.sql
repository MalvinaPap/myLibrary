SET search_path TO "Library";

CREATE POLICY "Access only to authenticated users" ON "Book" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "Author" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "Publisher" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "Type" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "Label" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "Group" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "LibraryLocation" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "BookAuthor" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "BookLabel" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "Status" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "Continent" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "Country" FOR ALL TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Access only to authenticated users" ON "Language" FOR ALL TO authenticated USING (auth.role() = 'authenticated');