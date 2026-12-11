/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.72276483846731, "KoPercent": 1.2772351615326822};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8324708926261319, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.47368421052631576, 500, 1500, "see books"], "isController": true}, {"data": [0.75, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.75, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/49ba171e-4b4a-485d-922a-6150c6c3b373"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.8, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6923076923076923, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d19d9c84-7398-4718-907d-d778c4516eb0"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4b2ee16a-54f1-46e1-b680-b85add921eb9"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/eee4c23c-9280-4c93-ba2d-79c9a7e67e4c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.14285714285714285, 500, 1500, "login"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/da18cd54-bde6-47f7-8469-5925d678cf22"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=49ba171e-4b4a-485d-922a-6150c6c3b373"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6f88ee1f-b357-4ae9-843f-4fa94a0e0d41"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/77533457-fb86-4307-b62b-c44c7aae0a0a"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8de8f78a-8a67-441b-b629-e4e7f8ed9226"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=22cb6710-cee0-4026-a652-6dfc8ffdb3e4"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=36481233-29d1-45a9-b9cc-bc35ac2f61ee"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=89165d18-4864-4911-9f4f-f7bd98e2e935"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.35714285714285715, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=920a6bb0-25ad-4d33-8635-7d8159061960"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=28e19168-e07a-47eb-b9bb-501766118b8f"], "isController": false}, {"data": [0.4318181818181818, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/8de8f78a-8a67-441b-b629-e4e7f8ed9226"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.4318181818181818, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.7307692307692307, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.4523809523809524, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8636363636363636, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.4180327868852459, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.7807017543859649, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d19d9c84-7398-4718-907d-d778c4516eb0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9581005586592178, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6af5fb1a-fefd-462f-9b93-80bb09906222"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=eee4c23c-9280-4c93-ba2d-79c9a7e67e4c"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/22cb6710-cee0-4026-a652-6dfc8ffdb3e4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6f88ee1f-b357-4ae9-843f-4fa94a0e0d41"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/36481233-29d1-45a9-b9cc-bc35ac2f61ee"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=da18cd54-bde6-47f7-8469-5925d678cf22"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/02d41637-694d-4e88-ab4b-cc2e359f73e7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/920a6bb0-25ad-4d33-8635-7d8159061960"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4b2ee16a-54f1-46e1-b680-b85add921eb9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e05c7273-ba3d-47a7-9059-578bcf8b9fde"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/28e19168-e07a-47eb-b9bb-501766118b8f"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/89165d18-4864-4911-9f4f-f7bd98e2e935"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1331, 17, 1.2772351615326822, 273.3102930127722, 80, 1922, 94.0, 693.0, 833.3999999999999, 1144.440000000002, 5.312630969724789, 738.8149945055083, 3.8873880208853056], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 57, 0, 0.0, 1272.2631578947369, 986, 1559, 1326.0, 1458.2, 1545.4, 1559.0, 0.2569593147751606, 309.20853643074497, 1.263466943254818], "isController": true}, {"data": ["deleteBook", 14, 1, 7.142857142857143, 535.1428571428572, 87, 1155, 452.0, 959.5, 1155.0, 1155.0, 0.07668963703890355, 0.014480946391204794, 0.05186286489203194], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, 7.142857142857143, 535.1428571428572, 87, 1155, 452.0, 959.5, 1155.0, 1155.0, 0.0778318276580959, 0.014696620917303683, 0.052635293606671296], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 132.0666666666667, 83, 271, 86.0, 270.4, 271.0, 271.0, 0.0806750891459735, 0.029664902571384006, 0.045558315315896755], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 97.6, 81, 245, 87.0, 155.60000000000005, 245.0, 245.0, 0.08075196227268322, 0.060011956337414005, 0.04053369981265545], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 152.86666666666667, 81, 585, 86.0, 389.4000000000001, 585.0, 585.0, 0.08068029625804786, 1.6018085328825993, 0.04704774828016502], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 130.0, 81, 742, 85.0, 352.0000000000002, 742.0, 742.0, 0.08075630975966921, 4.864626557587324, 0.04701321105930743], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/49ba171e-4b4a-485d-922a-6150c6c3b373", 3, 0, 0.0, 329.66666666666663, 181, 625, 183.0, 625.0, 625.0, 625.0, 0.05178842701284353, 0.03329496853853059, 0.033210677478939375], "isController": false}, {"data": ["goToProfile", 14, 1, 7.142857142857143, 241.7142857142857, 86, 423, 187.5, 399.0, 423.0, 423.0, 0.0764626207017084, 0.17469170032387382, 0.04942655594606108], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 14, 0, 0.0, 99.71428571428571, 82, 254, 87.5, 174.0, 254.0, 254.0, 0.08236020825366944, 0.061207146954143005, 0.041340963908580164], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 14, 0, 0.0, 109.5, 82, 256, 84.5, 253.0, 256.0, 256.0, 0.08236505368436535, 0.022039086630386822, 0.04697381967936461], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 526.0, 418, 599, 588.0, 599.0, 599.0, 599.0, 0.037528521676474115, 11.03463143707968, 0.021402985018614148], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 652.4, 561, 787, 589.0, 787.0, 787.0, 787.0, 0.03743832036719505, 33.68706647594962, 0.021314981224682335], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 219.6, 86, 266, 249.0, 266.0, 266.0, 266.0, 0.03758296439389953, 0.06650422996264253, 0.02081009844857523], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 15, 0, 0.0, 119.6, 82, 253, 87.0, 252.4, 253.0, 253.0, 0.07058856747561165, 0.05245888657123093, 0.03543215203365663], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 15, 0, 0.0, 107.46666666666667, 80, 253, 85.0, 251.2, 253.0, 253.0, 0.07058989623285254, 0.03302467410997906, 0.03946784041977458], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 15, 0, 0.0, 194.53333333333336, 81, 731, 88.0, 636.2, 731.0, 731.0, 0.07058624227080648, 8.484971821383867, 0.04068818939229951], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 15, 0, 0.0, 164.20000000000002, 81, 604, 86.0, 595.0, 604.0, 604.0, 0.0705895640388525, 2.783912697180182, 0.04075903928779836], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 120.0, 84, 256, 86.0, 256.0, 256.0, 256.0, 0.03762680232383131, 0.02796288727386292, 0.02112833138301075], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 20, 0, 0.0, 448.1500000000001, 83, 975, 493.0, 832.2, 967.9499999999999, 975.0, 0.11332728921124206, 51.0013196431607, 0.0617545189256573], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 14, 0, 0.0, 109.35714285714286, 82, 252, 86.5, 251.5, 252.0, 252.0, 0.08236311544367246, 0.02219943345942734, 0.04842050341512775], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 20, 0, 0.0, 361.15000000000003, 83, 693, 380.0, 656.8000000000001, 691.25, 693.0, 0.1133298578843582, 16.676643530848388, 0.0618665923411682], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 14, 0, 0.0, 132.2142857142857, 83, 252, 86.5, 252.0, 252.0, 252.0, 0.08228372604221156, 0.022178035534814834, 0.048454186331497624], "isController": false}, {"data": ["deleteBooks", 13, 1, 7.6923076923076925, 467.53846153846155, 86, 774, 450.0, 743.1999999999999, 774.0, 774.0, 0.07769450520553185, 0.014719466806516776, 0.05314066029870549], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/d19d9c84-7398-4718-907d-d778c4516eb0", 3, 0, 0.0, 364.6666666666667, 218, 552, 324.0, 552.0, 552.0, 552.0, 0.026924423144234134, 0.027178592503343115, 0.01726598749809285], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 15, 0, 0.0, 318.1333333333333, 171, 984, 178.0, 896.4000000000001, 984.0, 984.0, 0.07055801985973065, 11.349693888440715, 0.15627958291978494], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4b2ee16a-54f1-46e1-b680-b85add921eb9", 1, 0, 0.0, 401.0, 401, 401, 401.0, 401.0, 401.0, 401.0, 2.493765586034913, 0.45053382169576056, 1.7193344763092269], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 559.047619047619, 87, 1716, 397.0, 1267.0, 1671.4999999999993, 1716.0, 0.09195080194235122, 0.056481498458729414, 0.04157541142510607], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 20, 0, 0.0, 103.00000000000001, 82, 252, 86.0, 235.70000000000033, 251.95, 252.0, 0.11332472065456359, 0.08421885978332314, 0.05688369767231023], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/eee4c23c-9280-4c93-ba2d-79c9a7e67e4c", 3, 0, 0.0, 287.6666666666667, 188, 452, 223.0, 452.0, 452.0, 452.0, 0.017531044558071588, 0.024167960189919648, 0.011242238860482104], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 20, 0, 0.0, 118.44999999999997, 82, 255, 84.5, 253.9, 254.95, 255.0, 0.11332536278281762, 0.11542807947507691, 0.05987209107959407], "isController": false}, {"data": ["login", 21, 0, 0.0, 2000.8571428571431, 1021, 3747, 1912.0, 2940.0, 3671.199999999999, 3747.0, 0.09407084878782992, 26.924941366703848, 0.17907320475864108], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/da18cd54-bde6-47f7-8469-5925d678cf22", 3, 0, 0.0, 636.3333333333334, 375, 861, 673.0, 861.0, 861.0, 861.0, 0.01683785149014986, 0.023212337584890837, 0.010797710753774486], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 14, 0, 0.0, 102.92857142857143, 86, 265, 90.0, 186.5, 265.0, 265.0, 0.08257102582703729, 0.06684705118224016, 0.029351419336954666], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=49ba171e-4b4a-485d-922a-6150c6c3b373", 1, 0, 0.0, 426.0, 426, 426, 426.0, 426.0, 426.0, 426.0, 2.347417840375587, 0.42409404342723006, 1.6184345657276995], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6f88ee1f-b357-4ae9-843f-4fa94a0e0d41", 1, 0, 0.0, 506.0, 506, 506, 506.0, 506.0, 506.0, 506.0, 1.976284584980237, 0.35704360177865613, 1.3625555830039526], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/77533457-fb86-4307-b62b-c44c7aae0a0a", 1, 0, 0.0, 193.0, 193, 193, 193.0, 193.0, 193.0, 193.0, 5.181347150259067, 1.6545903497409327, 3.091604598445596], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8de8f78a-8a67-441b-b629-e4e7f8ed9226", 1, 0, 0.0, 579.0, 579, 579, 579.0, 579.0, 579.0, 579.0, 1.7271157167530224, 0.31202774179620035, 1.1907653281519863], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 20, 0, 0.0, 574.5000000000001, 167, 1068, 706.0, 915.5, 1060.4499999999998, 1068.0, 0.11326760036925237, 67.84148544440542, 0.2402511992207189], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=22cb6710-cee0-4026-a652-6dfc8ffdb3e4", 1, 0, 0.0, 398.0, 398, 398, 398.0, 398.0, 398.0, 398.0, 2.512562814070352, 0.4539298052763819, 1.7322942839195978], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=36481233-29d1-45a9-b9cc-bc35ac2f61ee", 1, 0, 0.0, 558.0, 558, 558, 558.0, 558.0, 558.0, 558.0, 1.7921146953405018, 0.32377072132616486, 1.2355790770609318], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=89165d18-4864-4911-9f4f-f7bd98e2e935", 1, 0, 0.0, 190.0, 190, 190, 190.0, 190.0, 190.0, 190.0, 5.263157894736842, 0.9508634868421052, 3.6287006578947367], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 287.59999999999997, 167, 827, 178.0, 639.8000000000001, 827.0, 827.0, 0.08063475680557348, 6.547783736910291, 0.17997404736754397], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, 28.571428571428573, 581.1428571428571, 84, 1044, 676.0, 1044.0, 1044.0, 1044.0, 0.05237952708769829, 44.76409336650704, 0.0942802257931757], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=920a6bb0-25ad-4d33-8635-7d8159061960", 1, 0, 0.0, 584.0, 584, 584, 584.0, 584.0, 584.0, 584.0, 1.7123287671232876, 0.3093562714041096, 1.180570419520548], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=28e19168-e07a-47eb-b9bb-501766118b8f", 1, 0, 0.0, 450.0, 450, 450, 450.0, 450.0, 450.0, 450.0, 2.2222222222222223, 0.4014756944444444, 1.5321180555555556], "isController": false}, {"data": ["register", 22, 6, 27.272727272727273, 656.8181818181818, 235, 1499, 687.5, 1196.2999999999997, 1476.0499999999997, 1499.0, 0.08720019976773037, 0.027435858307602666, 0.03934227762958148], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 99.05882352941177, 85, 258, 90.0, 125.99999999999989, 258.0, 258.0, 0.0943679015909318, 0.0732641423484285, 0.03354484001865154], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 14, 0, 0.0, 269.85714285714283, 171, 505, 256.5, 426.0, 505.0, 505.0, 0.08223829132327284, 0.12745328938479886, 0.18495584464599354], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 14, 0, 0.0, 349.14285714285717, 170, 1120, 254.0, 979.5, 1120.0, 1120.0, 0.12426109030230949, 21.40213523822626, 0.2749241951875455], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 12, 0, 0.0, 115.00000000000003, 83, 263, 87.5, 260.3, 263.0, 263.0, 0.0722117247770463, 0.053665158745441637, 0.03624690091347832], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 12, 0, 0.0, 86.0, 81, 92, 86.0, 91.4, 92.0, 92.0, 0.07220911760458287, 0.019321580296538778, 0.04118176238386367], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 12, 0, 0.0, 114.33333333333333, 81, 260, 87.5, 258.8, 260.0, 260.0, 0.0722121593240942, 0.019463433567822264, 0.042452851477641315], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 12, 0, 0.0, 120.75000000000001, 82, 335, 85.0, 315.50000000000006, 335.0, 335.0, 0.07221129023522828, 0.019463199321213872, 0.04252285938656509], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 86.0, 86, 86, 86.0, 86.0, 86.0, 86.0, 11.627906976744185, 3.429324127906977, 7.18795421511628], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8de8f78a-8a67-441b-b629-e4e7f8ed9226", 3, 0, 0.0, 287.6666666666667, 177, 501, 185.0, 501.0, 501.0, 501.0, 0.03376895282477291, 0.0281517865183084, 0.02165522039869877], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 817.4035087719296, 647, 1184, 712.0, 1090.6, 1110.5999999999997, 1184.0, 0.26115043639612395, 312.42671251116764, 0.5156700999931276], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 6, 27.272727272727273, 656.8181818181818, 235, 1499, 687.5, 1196.2999999999997, 1476.0499999999997, 1499.0, 0.08781208214421139, 0.027628375276907417, 0.03961834174865787], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 11, 0, 0.0, 137.36363636363635, 82, 337, 87.0, 319.4000000000001, 337.0, 337.0, 0.057911500697570346, 0.015608959172392009, 0.03410218253968254], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 11, 0, 0.0, 131.0909090909091, 84, 252, 87.0, 252.0, 252.0, 252.0, 0.05795910195006033, 0.0156217891974772, 0.03407361266985969], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 124.76470588235293, 82, 263, 86.0, 259.0, 263.0, 263.0, 0.08802816901408451, 0.023726342429577465, 0.051750935299295774], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 128.23529411764707, 83, 269, 87.0, 255.39999999999998, 269.0, 269.0, 0.08802908066570697, 0.023726588148178834, 0.0518374371498255], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 11, 0, 0.0, 115.72727272727272, 81, 260, 86.0, 256.6, 260.0, 260.0, 0.057911195813547006, 0.015495769192296758, 0.03302747886241353], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 87.3529411764706, 83, 91, 88.0, 90.2, 91.0, 91.0, 0.08802862483753542, 0.06541971045055121, 0.04418624332665352], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 11, 0, 0.0, 159.8181818181818, 83, 379, 89.0, 355.4000000000001, 379.0, 379.0, 0.057958796564624056, 0.04307289471257706, 0.02909259905685231], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 106.29411764705883, 82, 271, 85.0, 257.4, 271.0, 271.0, 0.0880277131953542, 0.023554290444850638, 0.050203305181725444], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 11, 0, 0.0, 111.18181818181819, 85, 331, 89.0, 284.20000000000016, 331.0, 331.0, 0.05705512562501296, 0.04490862427125044, 0.020281314187016328], "isController": false}, {"data": ["deleteAccount", 13, 1, 7.6923076923076925, 468.3076923076923, 84, 673, 452.0, 653.8, 673.0, 673.0, 0.07557041127743061, 0.014158098386862375, 0.051432386281063794], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1022.8095238095239, 732, 1922, 899.0, 1741.6000000000004, 1913.8, 1922.0, 0.09326990979467295, 0.04827446503044597, 0.042900515149698205], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 11, 0, 0.0, 315.6363636363636, 169, 599, 184.0, 582.6, 599.0, 599.0, 0.05788468318660443, 0.08970995333705199, 0.13018400915893555], "isController": false}, {"data": ["addBook", 61, 7, 11.475409836065573, 837.672131147541, 427, 1899, 729.0, 1322.0, 1547.1999999999998, 1899.0, 0.2955240222272822, 88.04370950927267, 1.0761239677854593], "isController": true}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 172.1929824561403, 83, 409, 90.0, 352.2, 356.0, 409.0, 0.2620147555678135, 0.19471995018272084, 0.1266575234434255], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 500.578947368421, 400, 695, 434.0, 655.4, 675.1999999999998, 695.0, 0.2617212072235053, 76.95472488566917, 0.13162736496104027], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 125.59649122807016, 81, 386, 87.0, 261.0, 281.2999999999996, 386.0, 0.2621871003946606, 0.46394826749523926, 0.12750896093412206], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d19d9c84-7398-4718-907d-d778c4516eb0", 1, 0, 0.0, 774.0, 774, 774, 774.0, 774.0, 774.0, 774.0, 1.2919896640826873, 0.23341610142118863, 0.890766311369509], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 636.736842105263, 559, 842, 603.0, 762.4000000000001, 786.8999999999999, 842.0, 0.2616130971777913, 235.39992470734904, 0.13131751166932104], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 14, 0, 0.0, 119.92857142857143, 85, 337, 90.5, 300.5, 337.0, 337.0, 0.11302171631549204, 0.08443516892710098, 0.040175688221522565], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 7, 3.910614525139665, 141.36871508379895, 82, 889, 90.0, 262.0, 335.0, 534.5999999999949, 0.7861082809261146, 1.6416469201792678, 0.3792186758906299], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 12, 0, 0.0, 122.25000000000001, 85, 269, 92.0, 263.3, 269.0, 269.0, 0.07570309247132746, 0.058625539384533853, 0.026910083651917178], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6af5fb1a-fefd-462f-9b93-80bb09906222", 1, 0, 0.0, 187.0, 187, 187, 187.0, 187.0, 187.0, 187.0, 5.347593582887701, 1.7076788101604279, 3.1908004679144386], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 88.33333333333334, 83, 96, 88.0, 93.6, 96.0, 96.0, 0.0819676610254701, 0.06651867803922426, 0.02913694200514757], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=eee4c23c-9280-4c93-ba2d-79c9a7e67e4c", 1, 0, 0.0, 429.0, 429, 429, 429.0, 429.0, 429.0, 429.0, 2.331002331002331, 0.4211283508158508, 1.6071168414918415], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 12, 0, 0.0, 238.91666666666663, 167, 590, 176.5, 573.2, 590.0, 590.0, 0.07217263694757861, 0.11185349105059302, 0.16231795204128274], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 239.1764705882353, 168, 363, 179.0, 358.2, 363.0, 363.0, 0.08798761962434462, 0.13636362533577628, 0.197886218744986], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/22cb6710-cee0-4026-a652-6dfc8ffdb3e4", 3, 0, 0.0, 325.0, 224, 468, 283.0, 468.0, 468.0, 468.0, 0.021889980955716568, 0.025873216422593378, 0.014037520339440637], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6f88ee1f-b357-4ae9-843f-4fa94a0e0d41", 3, 0, 0.0, 285.3333333333333, 182, 440, 234.0, 440.0, 440.0, 440.0, 0.051622672677840105, 0.033188404472244214, 0.03310438319509929], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/36481233-29d1-45a9-b9cc-bc35ac2f61ee", 3, 0, 0.0, 312.6666666666667, 210, 389, 339.0, 389.0, 389.0, 389.0, 0.023719165085388995, 0.028035250138361795, 0.015210532297596457], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=da18cd54-bde6-47f7-8469-5925d678cf22", 1, 0, 0.0, 697.0, 697, 697, 697.0, 697.0, 697.0, 697.0, 1.4347202295552368, 0.25920238522238165, 0.9891723457675754], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 15, 0, 0.0, 98.13333333333333, 85, 169, 89.0, 136.00000000000003, 169.0, 169.0, 0.07117978114589957, 0.059015267766473374, 0.025302187829206485], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/02d41637-694d-4e88-ab4b-cc2e359f73e7", 2, 0, 0.0, 194.5, 187, 202, 194.5, 202.0, 202.0, 202.0, 0.01705378764623623, 0.02863670689228828, 0.010600327965653671], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 20, 0, 0.0, 89.1, 85, 96, 89.0, 93.80000000000001, 95.9, 96.0, 0.11030405312243198, 0.0856364474925131, 0.039209643883364495], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/920a6bb0-25ad-4d33-8635-7d8159061960", 3, 0, 0.0, 274.0, 179, 444, 199.0, 444.0, 444.0, 444.0, 0.02372085300187395, 0.023790347688402873, 0.015211614717998593], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4b2ee16a-54f1-46e1-b680-b85add921eb9", 3, 0, 0.0, 339.6666666666667, 238, 443, 338.0, 443.0, 443.0, 443.0, 0.026379424049241592, 0.026456707518135857, 0.01691649263574412], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e05c7273-ba3d-47a7-9059-578bcf8b9fde", 1, 0, 0.0, 199.0, 199, 199, 199.0, 199.0, 199.0, 199.0, 5.025125628140704, 1.6047032035175879, 2.998390389447236], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/28e19168-e07a-47eb-b9bb-501766118b8f", 3, 0, 0.0, 558.3333333333334, 179, 1071, 425.0, 1071.0, 1071.0, 1071.0, 0.034034442856170445, 0.028373114633675946, 0.021825472795135345], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/89165d18-4864-4911-9f4f-f7bd98e2e935", 3, 0, 0.0, 410.6666666666667, 217, 592, 423.0, 592.0, 592.0, 592.0, 0.08091051297265225, 0.03803215518636388, 0.05188597348832191], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 14, 0, 0.0, 98.85714285714286, 82, 253, 88.0, 172.5, 253.0, 253.0, 0.124359327393695, 0.0924193829556659, 0.0624225530081633], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 14, 0, 0.0, 131.64285714285714, 82, 254, 87.0, 250.5, 254.0, 254.0, 0.124359327393695, 0.05995896142196008, 0.06943164456327669], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 14, 0, 0.0, 211.85714285714283, 80, 866, 86.0, 808.0, 866.0, 866.0, 0.12436374619136027, 16.01483384670392, 0.07158549341316302], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 14, 0, 0.0, 203.85714285714286, 83, 584, 164.5, 498.0, 584.0, 584.0, 0.12436485093984294, 5.252645251483495, 0.07170757937142451], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 35.294117647058826, 0.4507888805409467], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 5.882352941176471, 0.07513148009015777], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 5.882352941176471, 0.07513148009015777], "isController": false}, {"data": ["401/Unauthorized", 9, 52.94117647058823, 0.67618332081142], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1331, 17, "401/Unauthorized", 9, "406/Not Acceptable", 6, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 7, "401/Unauthorized", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
