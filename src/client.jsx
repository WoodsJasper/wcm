import React from 'react'
import {hydrateRoot, createRoot} from 'react-dom/client'
import App from './main.jsx'
import {route} from './utils.js'
const root=document.getElementById('root')
if(root.hasChildNodes()) hydrateRoot(root,<App initialRoute={root.dataset.page}/>)
else createRoot(root).render(<App initialRoute={route()}/>)
