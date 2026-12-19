# syntax=docker/dockerfile:1

# Client build
FROM node:22-alpine AS client-build
WORKDIR /src/client
COPY client/package.json client/package-lock.json ./
RUN npm ci
COPY client/ ./
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build

# Server build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS server-build
WORKDIR /src/server
COPY server/MapMind.Api.csproj ./
RUN dotnet restore
COPY server/ ./
RUN dotnet publish MapMind.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

# Runtime image
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
RUN mkdir -p /data
COPY --from=server-build /app/publish ./
COPY --from=client-build /src/client/dist ./wwwroot
ENV ASPNETCORE_ENVIRONMENT=Production
ENV ConnectionStrings__DefaultConnection="Data Source=/data/mapmind.db"
EXPOSE 8080
CMD ["sh", "-c", "dotnet MapMind.Api.dll --urls http://+:$PORT"]
