(async () => {
  try {
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzY5OTY1MTY0LCJleHAiOjE3NzA1Njk5NjR9.oVpEt1goe4xKravllZT6DyklJFmAROZPwr9BKDnYJIY';
    const res = await fetch('http://localhost:4000/api/groups', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ name: 'Groupe Test Node', description: 'Créé via script Node' })
    });

    console.log('status', res.status);
    const text = await res.text();
    console.log('body:', text);
  } catch (err) {
    console.error('request error', err);
  }
})();
