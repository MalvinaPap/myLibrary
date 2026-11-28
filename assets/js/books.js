let allBooks = [];

// Utility function for CSV export
function arrayToCSV(data) {
  if (!data.length) return '';
  const keys = Object.keys(data[0]);
  const csvRows = [
    keys.join(','), // header
    ...data.map(row => keys.map(k => `"${String(row[k] ?? '').replace(/"/g, '""')}"`).join(','))
  ];
  return csvRows.join('\n');
}


// --- LOAD BOOKS ----------------------------------------------
async function loadBooks(
  Continent = '', Country = '', Library = '', Author = '', Publisher = '', Language = '', Translator = '',
  Type = '', Group = '',Status = '', Label = '', Search = '', SortField = 'created_at', SortOrder = 'desc'
) {

  let query = db.from('book_full_view').select('*');
  const filterMap = { Continent, Country, Library, Group, Creators: Author, Translator, Publisher, Language, Status };

  Object.entries(filterMap).forEach(([key, val]) => {
    if (val) {
      const method = ['Library', 'Publisher', 'Language', 'Status', 'Group', 'Translator'].includes(key) ? 'eq' : 'ilike';
      query = query[method](key, method === 'ilike' ? `%${val}%` : val);
    }
  });

  if (Array.isArray(Type) && Type.length) query = query.in('Type', Type);
  if (Array.isArray(Label) && Label.length) Label.forEach(l => query = query.ilike('Labels', `%${l}%`));
  if (Search) query = query.or([
    `Title.ilike.%${Search}%`,
    `OriginalTitle.ilike.%${Search}%`,
    `Isbn13.ilike.%${Search}%`,
    `Isbn10.ilike.%${Search}%`,
    `Creators.ilike.%${Search}%`,
    `Translator.ilike.%${Search}%`,
    `Group.ilike.%${Search}%`
  ].join(','));

  query = query.order(SortField, { ascending: SortOrder === 'asc' });
  const { data, error } = await query;
  const list = document.getElementById('book-list');

  if (error) {
    console.error('❌ Error fetching books:', error);
    list.innerHTML = `<div class="text-danger">Error: ${error.message}</div>`;
    return;
  }

  allBooks = data || [];
  list.innerHTML = '';
  if (!data || !data.length) return list.innerHTML = '<div>No books found.</div>';

  const totalCountEl = document.createElement('div');
  totalCountEl.className = "mb-3 fw-bold";
  totalCountEl.textContent = `📚 ${data.length} book${data.length > 1 ? 's' : ''} found`;
  
  if (data.length > 0) {
    const downloadBtn = document.createElement('button');
    downloadBtn.id = 'download-books-btn';
    downloadBtn.className = 'btn btn-secondary btn-sm ms-3';
    downloadBtn.textContent = 'Download (CSV)';
    downloadBtn.addEventListener('click', () => {
      const csv = arrayToCSV(allBooks);
      // Add UTF-8 BOM for Excel/Greek support
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'books.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
    totalCountEl.appendChild(downloadBtn);
  }
  
  list.appendChild(totalCountEl);

  const gridContainer = document.createElement('div');
  gridContainer.className = 'row g-3';
  const fragment = document.createDocumentFragment();

  data.forEach(book => {
    const col = document.createElement('div');
    col.className = 'col-12 col-sm-6 col-lg-4';
    const creatorsBadges = makeBadges(book.Creators, book.ID, 'author', true);
    const labelsBadges   = makeBadges(book.Labels, book.ID, 'label', true);
    const countryBadges  = makeBadges(book.Country);

    // Build ISBN line
    let isbnLine = '';
    if (safe(book.Isbn10) && safe(book.Isbn13)) {
      isbnLine = `<em>Isbn13:</em> ${safe(book.Isbn13)},  <em>Isbn10:</em> ${safe(book.Isbn10)}<br>`;
    } else if (safe(book.Isbn10)) {
      isbnLine = `<em>Isbn10:</em> ${safe(book.Isbn10)}<br>`;
    } else if (safe(book.Isbn13)) {
      isbnLine = `<em>Isbn13:</em> ${safe(book.Isbn13)}<br>`;
    }

    // Check if original language is different from language or is null
  const showOriginalFields = !book.OriginalLanguage || book.OriginalLanguage !== book.Language;

  // Build conditional fields for "Show More" section
  let originalFieldsHtml = '';
  if (showOriginalFields) {
    originalFieldsHtml = `
      <em>Translator:</em> ${safe(book.Translator)}<br>
      <em>Original Title:</em> ${safe(book.OriginalTitle)}<br>
      <em>Original Language:</em> ${safe(book.OriginalLanguage)}<br>
    `;
  }

    col.innerHTML = `
    <div class="card h-100 shadow-sm rounded">
      
    <div class="card-body p-3">
        <h5 class="card-title mb-2">${safe(book.Title)} </h5>
        <h6 class="card-title mb-2">${safe(book.Group) !== '' ? `(${book.Group})` : ''} </h6> 
        ${isbnLine} 
        <em>Type:</em> ${safe(book.Type)}<br>
        <em>Language:</em> ${safe(book.Language)}<br>
        ${creatorsBadges ? `<em>Author:</em> ${creatorsBadges} <br>` : ''} 
        <em>Publisher:</em> ${safe(book.Publisher)}<br>
        ${labelsBadges ? `<em>Labels:</em> ${labelsBadges}<br>` : ''}
        <button class="btn btn-link btn-sm" data-bs-toggle="collapse" data-bs-target="#extra-info-${book.ID}">
          Show More
        </button>
        <div class="collapse" id="extra-info-${book.ID}">
            <em>Publication Year:</em> ${safe(book.PublicationYear)}<br>
            ${countryBadges ? `<em>Country:</em> ${countryBadges}<br>` : `<em>Country:</em><br>`}
            ${originalFieldsHtml}
            <em>Original Publication Year:</em> ${safe(book.OriginalPublicationYear)}<br>
            <em>#Pages:</em> ${safe(book.NumPages)}<br>
            <em>Notes:</em> ${safe(book.Notes)}<br>
            <em>Status:</em> ${safe(book.Status)}<br>
            <em>Library:</em> ${safe(book.Library)}<br>
            <em>created_at:</em> ${book.created_at}
        </div>
      </div>
      <div class="d-flex mb-2">
        <div class="ms-auto">
          <button class="btn btn-primary btn-sm edit-btn me-2" data-id="${book.ID}">✎</button>
          <button class="btn btn-danger btn-sm delete-btn me-2" data-id="${book.ID}">🗑</button>
        </div>
      </div>
    </div>`;
    fragment.appendChild(col);
  });

  gridContainer.appendChild(fragment);
  list.appendChild(gridContainer);
}

// --- FILTERS --------------------------------------------------

document.addEventListener('DOMContentLoaded', async () => {
  $('#type-filter').select2({ placeholder: "Select Type(s)", allowClear: true, width: '100%'});
  $('#label-filter').select2({ placeholder: "Select Label(s)", allowClear: true, width: '100%'});

  await Promise.all([
    populateFilterOptions('library-filter', 'LibraryLocation'),
    populateFilterOptions('country-filter', 'Country'),
    populateFilterOptions('continent-filter', 'Continent'),
    populateFilterOptions('author-filter', 'author_view'),
    populateFilterOptions('translator-filter', 'translator_view'),
    populateFilterOptions('publisher-filter', 'Publisher'),
    populateFilterOptions('lang-filter', 'language_view'),
    populateFilterOptions('type-filter', 'Type'),
    populateFilterOptions('status-filter', 'Status'),
    populateFilterOptions('label-filter', 'Label'),
    populateFilterOptions('group-filter', 'Group')
  ]);
  await loadBooks();

  ['continent-filter','country-filter','author-filter','library-filter','publisher-filter','group-filter','lang-filter','status-filter','translator-filter']
    .forEach(id => document.getElementById(id).addEventListener('change', applyFilters));
  $('#type-filter').on('change', applyFilters);
  $('#label-filter').on('change', applyFilters);
  document.getElementById('search-filter').addEventListener('input', applyFilters);
  document.getElementById('sort-field').addEventListener('change', applyFilters);
  document.getElementById('sort-order').addEventListener('change', applyFilters);
});

async function applyFilters() {
  const getVal = id => document.getElementById(id).value.trim();
  await loadBooks(
    getVal('continent-filter'), getVal('country-filter'), getVal('library-filter'),
    getVal('author-filter'), getVal('publisher-filter'), getVal('lang-filter'), getVal('translator-filter'),
    ($('#type-filter').val() || []).filter(Boolean), getVal('group-filter'), getVal('status-filter'),
    ($('#label-filter').val() || []).filter(Boolean),
    getVal('search-filter'),
    document.getElementById('sort-field').value,
    document.getElementById('sort-order').checked ? 'desc' : 'asc'
  );
}

// --- ADD BOOK -------------------------------------------------

document.getElementById('add-book-btn').addEventListener('click', async () => {
  await Promise.all([
    populateModalOptions('modal-publisher-select', 'Publisher'),
    populateModalOptions('modal-type-select', 'Type'),
    populateModalOptions('modal-author-select', 'author_view'),
    populateModalOptions('modal-translator-select', 'translator_view'),
    populateModalOptions('modal-language-select', 'Language'),
    populateModalOptions('modal-original-language-select', 'Language'),
    populateModalOptions('modal-status-select', 'Status'),
    populateModalOptions('modal-library-select', 'LibraryLocation'),
    populateModalOptions('modal-group-select', 'Group')
  ]);
  new bootstrap.Modal(document.getElementById('addBookModal')).show();
});

handleFormSubmit('add-author-form', 'BookAuthor');
handleFormSubmit('add-label-form', 'BookLabel');

handleFormSubmit('add-book-form', 'Book', 
  d => {
    return {
      Name: d.Name || null,
      OriginalTitle: d.OriginalTitle || null,
      PublisherId: d.Publisher || null,
      TypeId: d.Type || null,
      GroupId: d.Group || null,
      LanguageId: d.Language || null,
      OriginalLanguageId: d.OriginalLanguage || null,
      TranslatorId: d.Translator || null,
      StatusId: d.Status || null, 
      LibraryLocationId: d.LibraryLocation || null,
      Isbn10: d.ISBN10 || null,
      Isbn13: d.ISBN13 || null,
      PublicationYear: d.PublicationYear ? parseInt(d.PublicationYear, 10) : null,
      OriginalPublicationYear: d.OriginalPublicationYear ? parseInt(d.OriginalPublicationYear, 10) : null,
      NumPages: d.NumPages ? parseInt(d.NumPages, 10) : null,
      Notes: d.Notes || null
    };
  },
  // After insert callback for handling author relationship
  async (insertedBook, formData) => {
    if (formData.Author) {
      const { error: authorError } = await db.from('BookAuthor').insert([{
        BookId: insertedBook.ID,
        AuthorId: parseInt(formData.Author, 10)
      }]);
      
      if (authorError) {
        alert(`❌ Error linking author: ${authorError.message}`);
      }
    }
  }
);

// --- EDIT / DELETE / BADGE HANDLING --------------------------

// Helper function to set dropdown values
function setDropdownValue(selectId, value) {
  if (!value) return;
  const select = document.getElementById(selectId);
  const options = select.querySelectorAll('option');
  for (let option of options) {
    if (option.textContent === value) {
      select.value = option.value;
      break;
    }
  }
}

document.addEventListener("click", async (e) => {
  const bookId = e.target.dataset.id;
  if (e.target.classList.contains("edit-btn")) {
    // Find the current book data
    const currentBook = allBooks.find(book => book.ID == bookId);
    
    document.getElementById('editBookModalLabel').textContent = `Edit Book ID: ${bookId}`;
    document.getElementById('edit-book-id').value = bookId;
    
    // Populate dropdown options first
    await Promise.all([
      populateModalOptions('edit-status-select', 'Status'),
      populateModalOptions('edit-library-select', 'LibraryLocation'),
      populateModalOptions('edit-translator-select', 'translator_view'),
      populateModalOptions('edit-group-select', 'Group'),
      populateModalOptions('edit-publisher-select', 'Publisher'),
      populateModalOptions('edit-type-select', 'Type'),
      populateModalOptions('edit-original-language-select', 'Language')
    ]);

    // Set current values in the form
    if (currentBook) {
      // Set text inputs
      document.querySelector('#edit-book-form input[name="Name"]').value = currentBook.Title || '';
      document.querySelector('#edit-book-form input[name="OriginalName"]').value = currentBook.OriginalTitle || '';
      document.querySelector('#edit-book-form input[name="ISBN13"]').value = currentBook.Isbn13 || '';
      document.querySelector('#edit-book-form input[name="ISBN10"]').value = currentBook.Isbn10 || '';
      document.querySelector('#edit-book-form input[name="PublicationYear"]').value = currentBook.PublicationYear || '';
      document.querySelector('#edit-book-form input[name="OriginalPublicationYear"]').value = currentBook.OriginalPublicationYear || '';
      document.querySelector('#edit-book-form input[name="NumPages"]').value = currentBook.NumPages || '';
      document.querySelector('#edit-book-form textarea[name="Notes"]').value = currentBook.Notes || '';
      
      // Set dropdowns with a small delay to ensure DOM is updated
      setTimeout(() => {
        setDropdownValue('edit-publisher-select', currentBook.Publisher);
        setDropdownValue('edit-type-select', currentBook.Type);
        setDropdownValue('edit-original-language-select', currentBook.OriginalLanguage);
        setDropdownValue('edit-status-select', currentBook.Status);
        setDropdownValue('edit-library-select', currentBook.Library);
        setDropdownValue('edit-translator-select', currentBook.Translator);
        setDropdownValue('edit-group-select', currentBook.Group);
      }, 10);
    }
    new bootstrap.Modal(document.getElementById('editBookModal')).show();
  }
  if (e.target.classList.contains('delete-btn')) {
    if (confirm('Are you sure you want to delete this book?')) {
      const { error } = await db.from('Book').delete().eq('ID', bookId);
      if (error) alert('Error deleting book: ' + error.message);
      else await applyFilters();
    }
  }
  if (e.target.classList.contains('add-author-btn')) {
    await showModal('addAuthorModal', 'add-author-form', 'addAuthorModalLabel', `Add Author (Book ID: ${bookId})`, 'modal-author-select-1', 'author_view', bookId);
  }
  if (e.target.classList.contains('add-label-btn')) {
    await showModal('addLabelModal', 'add-label-form', 'addLabelModalLabel', `Add Label (Book ID: ${bookId})`, 'modal-label-select', 'Label', bookId);
  }
});

// --- EDIT FORM -----------------------------------------------

document.getElementById('edit-book-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(this).entries());
  const updateData = {};
  if (data.Name) updateData.Name = data.Name;
  if (data.OriginalName) updateData.OriginalTitle = data.OriginalName;
  if (data.Publisher) updateData.PublisherId = parseInt(data.Publisher, 10);
  if (data.Status) updateData.StatusId = parseInt(data.Status, 10);
  if (data.Type) updateData.TypeId = parseInt(data.Type, 10);
  if (data.OriginalLanguage) updateData.OriginalLanguageId = parseInt(data.OriginalLanguage, 10);
  if (data.Translator) updateData.TranslatorId = parseInt(data.Translator, 10);
  if (data.Group) updateData.GroupId = parseInt(data.Group, 10);
  if (data.ISBN10) updateData.Isbn10 = data.ISBN10;
  if (data.ISBN13) updateData.Isbn13 = data.ISBN13;
  if (data.Library) updateData.LibraryLocationId = data.Library;
  if (data.PublicationYear) updateData.PublicationYear = parseInt(data.PublicationYear, 10);
  if (data.OriginalPublicationYear) updateData.OriginalPublicationYear = parseInt(data.OriginalPublicationYear, 10);
  if (data.NumPages) updateData.NumPages = parseInt(data.NumPages, 10);
  if (data.Notes !== undefined) updateData.Notes = data.Notes;
  if (!Object.keys(updateData).length) return;
  const { error } = await db.from('Book').update(updateData).eq('ID', parseInt(data.bookId, 10));
  bootstrap.Modal.getInstance(document.getElementById('editBookModal')).hide();
  if (error) alert(`❌ Error editing Book ID ${data.bookId}: ${error.message}`);
  else { await applyFilters(); this.reset(); }
});

// --- BADGE DELETION ------------------------------------------

document.getElementById('book-list').addEventListener('click', async e => {
  if (!e.target.classList.contains('badge-delete-btn')) return;
  const { bookId, type, name } = e.target.dataset;
  if (!confirm(`Remove \"${name}\" from this book?`)) return;
  let error;
  if (type === 'label') {
    const { data: label, error: lookupError } = await db.from('Label').select('ID').eq('Name', name).maybeSingle();
    if (!label || lookupError) return alert(`Could not find label \"${name}\"`);
    ({ error } = await db.from('BookLabel').delete().eq('BookId', bookId).eq('LabelId', label.ID));
  }
  if (type === 'author') {
    const { data: author, error: lookupError } = await db.from('Author').select('ID').eq('Name', name).maybeSingle();
    if (!author || lookupError) return alert(`Could not find author \"${name}\"`);
    ({ error } = await db.from('BookAuthor').delete().eq('BookId', bookId).eq('AuthorId', author.ID));
  }
  if (error) alert(`Error removing ${type}: ${error.message}`);
  else await applyFilters();
});





