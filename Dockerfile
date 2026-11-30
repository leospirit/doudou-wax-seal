FROM nginx:alpine
# 一行起站： docker build -t doudou-seal . && docker run -d -p 8080:80 doudou-seal
COPY site/ /usr/share/nginx/html/
COPY deploy/docker-nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
