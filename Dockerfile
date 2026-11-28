FROM nginx:alpine

# Usunięcie domyślnej zawartości i konfiguracji Nginx
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf

# Skopiowanie dedykowanej konfiguracji Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Skopiowanie plików aplikacji do serwera
COPY index.html style.css app.js /usr/share/nginx/html/
COPY js/ /usr/share/nginx/html/js/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
