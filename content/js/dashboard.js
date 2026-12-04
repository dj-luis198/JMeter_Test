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

    var data = {"OkPercent": 98.09104258443466, "KoPercent": 1.908957415565345};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.824889170360988, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4649122807017544, 500, 1500, "see books"], "isController": true}, {"data": [0.7692307692307693, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.7692307692307693, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8f1feec1-ef60-45b8-be9e-e89ca25601d5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7777777777777778, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b32ba3c0-4e4e-477c-be6e-45ee01663c5b"], "isController": false}, {"data": [0.8461538461538461, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=07f48126-df59-41e6-85ad-bda29001caa3"], "isController": false}, {"data": [0.9210526315789473, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=941fdf51-92b7-4255-999f-9613c7297d86"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.14285714285714285, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b8181d64-5477-4afd-804a-90272dca4519"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/cb54314e-1fd4-4190-99d1-f93e856d4403"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/842b4d69-41f8-40cc-be3a-7c55d7a0f633"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=72af6a81-9974-41a6-b1f9-b4af202360bb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fdf08a5a-cf43-4d34-935c-99b4ff29cf86"], "isController": false}, {"data": [0.6944444444444444, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5f982dcd-18f8-4483-9c4c-fee13ec36356"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2a87189d-b66b-433d-a905-0bdb200bf724"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.3888888888888889, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/06511966-ab2a-4f27-b178-9fa7eb471cd4"], "isController": false}, {"data": [0.34782608695652173, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8f1feec1-ef60-45b8-be9e-e89ca25601d5"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/07f48126-df59-41e6-85ad-bda29001caa3"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b32ba3c0-4e4e-477c-be6e-45ee01663c5b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.34782608695652173, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6153846153846154, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=842b4d69-41f8-40cc-be3a-7c55d7a0f633"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f0b560e3-73e0-473c-88e7-9ade5ea0a439"], "isController": false}, {"data": [0.47619047619047616, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cb54314e-1fd4-4190-99d1-f93e856d4403"], "isController": false}, {"data": [0.3515625, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.7807017543859649, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9108108108108108, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/941fdf51-92b7-4255-999f-9613c7297d86"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/72af6a81-9974-41a6-b1f9-b4af202360bb"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5f982dcd-18f8-4483-9c4c-fee13ec36356"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f3b1d8c3-a60e-4852-b82f-d0ae8e9f74d3"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fdf08a5a-cf43-4d34-935c-99b4ff29cf86"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2a87189d-b66b-433d-a905-0bdb200bf724"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/b8181d64-5477-4afd-804a-90272dca4519"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=06511966-ab2a-4f27-b178-9fa7eb471cd4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1362, 26, 1.908957415565345, 274.41262848751836, 79, 2487, 93.0, 700.0, 876.8499999999999, 1224.2199999999993, 5.513366472902735, 759.0488574729493, 4.043775027981751], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 57, 0, 0.0, 1262.40350877193, 1005, 1709, 1218.0, 1491.0, 1620.7, 1709.0, 0.24475704642654714, 294.5260108372087, 1.2034684851149071], "isController": true}, {"data": ["deleteBook", 13, 1, 7.6923076923076925, 470.92307692307696, 94, 857, 455.0, 734.5999999999999, 857.0, 857.0, 0.08444245246864263, 0.01599788650284831, 0.05708365608213003], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, 7.6923076923076925, 470.92307692307696, 94, 857, 455.0, 734.5999999999999, 857.0, 857.0, 0.08497953954163343, 0.01609963932722352, 0.05744673049392723], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 134.99999999999997, 79, 264, 89.0, 263.2, 264.0, 264.0, 0.08495285116760198, 0.03023712464582157, 0.04802998398388894], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 87.6470588235294, 80, 91, 90.0, 91.0, 91.0, 91.0, 0.08494945507423084, 0.06313138214012662, 0.042640644441557275], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 147.05882352941177, 80, 618, 89.0, 337.19999999999976, 618.0, 618.0, 0.08495412477262279, 1.4909234169798309, 0.04959724092739921], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 148.7058823529412, 81, 823, 88.0, 366.9999999999996, 823.0, 823.0, 0.0849532756983659, 4.518086341574634, 0.04951378304432562], "isController": false}, {"data": ["goToProfile", 13, 1, 7.6923076923076925, 196.46153846153848, 89, 346, 191.0, 296.4, 346.0, 346.0, 0.08439037690040638, 0.1802551064292484, 0.05455072064513198], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 19, 0, 0.0, 96.42105263157895, 81, 258, 88.0, 92.0, 258.0, 258.0, 0.09670490751957002, 0.07186761193593046, 0.048541330532284176], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 19, 0, 0.0, 131.26315789473685, 82, 265, 88.0, 265.0, 265.0, 265.0, 0.09662572787143693, 0.025854931090599335, 0.05510686042667887], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 545.1428571428572, 408, 699, 615.0, 699.0, 699.0, 699.0, 0.06598544549602202, 19.401911898825457, 0.03763232438445006], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 753.5714285714286, 607, 961, 786.0, 961.0, 961.0, 961.0, 0.06587925274104747, 59.27826741976848, 0.03750742612112371], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 234.57142857142856, 91, 265, 257.0, 265.0, 265.0, 265.0, 0.06610009442870633, 0.11696618271954673, 0.036600345254957506], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 19, 0, 0.0, 114.57894736842105, 81, 267, 89.0, 265.0, 267.0, 267.0, 0.10822449177209062, 0.08042855296734468, 0.05432362184653767], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8f1feec1-ef60-45b8-be9e-e89ca25601d5", 1, 0, 0.0, 440.0, 440, 440, 440.0, 440.0, 440.0, 440.0, 2.2727272727272725, 0.41060014204545453, 1.5669389204545454], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 19, 0, 0.0, 130.6842105263158, 81, 267, 88.0, 264.0, 267.0, 267.0, 0.10822264245517305, 0.0289580117507006, 0.061720725775215875], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 19, 0, 0.0, 132.52631578947373, 83, 264, 89.0, 262.0, 264.0, 264.0, 0.10822202603024521, 0.02916921795346453, 0.06362271452168712], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 19, 0, 0.0, 127.31578947368422, 81, 344, 88.0, 267.0, 344.0, 344.0, 0.1082263411522118, 0.02917038101368209, 0.06373094112771847], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 112.14285714285714, 85, 247, 91.0, 247.0, 247.0, 247.0, 0.06620011348590883, 0.04919754527614905, 0.03717291528749764], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 19, 0, 0.0, 96.26315789473684, 80, 264, 88.0, 91.0, 264.0, 264.0, 0.09671179883945841, 0.026066852030947774, 0.05685595986460348], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 501.55555555555566, 81, 1049, 657.5, 969.8000000000002, 1049.0, 1049.0, 0.08630237475367863, 43.152020809060794, 0.046616017960483105], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 19, 0, 0.0, 103.89473684210525, 82, 263, 85.0, 261.0, 263.0, 263.0, 0.09662228821920038, 0.02604272612158135, 0.05689769511345491], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 379.7222222222223, 81, 789, 450.5, 718.8000000000001, 789.0, 789.0, 0.08630030588663976, 14.107646596651547, 0.046699178109447965], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b32ba3c0-4e4e-477c-be6e-45ee01663c5b", 1, 0, 0.0, 409.0, 409, 409, 409.0, 409.0, 409.0, 409.0, 2.444987775061125, 0.441721424205379, 1.6857044621026895], "isController": false}, {"data": ["deleteBooks", 13, 1, 7.6923076923076925, 485.0769230769231, 90, 1339, 415.0, 1028.9999999999998, 1339.0, 1339.0, 0.08516771488469602, 0.016135289734014676, 0.0582521066725629], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=07f48126-df59-41e6-85ad-bda29001caa3", 1, 0, 0.0, 483.0, 483, 483, 483.0, 483.0, 483.0, 483.0, 2.070393374741201, 0.37404567805383027, 1.427439182194617], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 19, 0, 0.0, 280.57894736842104, 167, 533, 185.0, 528.0, 533.0, 533.0, 0.10816965556504411, 0.16764183923996584, 0.24327609059208652], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=941fdf51-92b7-4255-999f-9613c7297d86", 1, 0, 0.0, 1339.0, 1339, 1339, 1339.0, 1339.0, 1339.0, 1339.0, 0.7468259895444362, 0.13492461725168037, 0.5149015123226288], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 385.5238095238096, 99, 884, 394.0, 710.4000000000001, 870.4999999999998, 884.0, 0.09090122067353476, 0.05583678496450523, 0.041100844894381434], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 96.05555555555557, 83, 251, 87.5, 107.00000000000023, 251.0, 251.0, 0.08630154719495998, 0.06413620841344195, 0.04331933130684515], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 147.61111111111111, 83, 336, 89.0, 273.0000000000001, 336.0, 336.0, 0.08623332822321018, 0.09502882828069907, 0.04515647157174613], "isController": false}, {"data": ["login", 21, 0, 0.0, 1978.3809523809525, 1157, 3807, 1867.0, 2696.4, 3701.5999999999985, 3807.0, 0.09004952723998198, 36.03127227787783, 0.18563921094101754], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b8181d64-5477-4afd-804a-90272dca4519", 1, 0, 0.0, 398.0, 398, 398, 398.0, 398.0, 398.0, 398.0, 2.512562814070352, 0.4539298052763819, 1.7322942839195978], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 19, 0, 0.0, 100.63157894736841, 85, 265, 91.0, 97.0, 265.0, 265.0, 0.09909303793177184, 0.08022278168499887, 0.035224478327309516], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cb54314e-1fd4-4190-99d1-f93e856d4403", 3, 0, 0.0, 363.33333333333337, 174, 675, 241.0, 675.0, 675.0, 675.0, 0.020019084860900725, 0.023661880576149263, 0.01283775949738751], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/842b4d69-41f8-40cc-be3a-7c55d7a0f633", 3, 0, 0.0, 524.6666666666666, 203, 959, 412.0, 959.0, 959.0, 959.0, 0.04253629764065336, 0.03546076115159936, 0.027277508578153354], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=72af6a81-9974-41a6-b1f9-b4af202360bb", 1, 0, 0.0, 564.0, 564, 564, 564.0, 564.0, 564.0, 564.0, 1.7730496453900708, 0.32032635195035464, 1.2224346187943265], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fdf08a5a-cf43-4d34-935c-99b4ff29cf86", 1, 0, 0.0, 408.0, 408, 408, 408.0, 408.0, 408.0, 408.0, 2.450980392156863, 0.44280407475490197, 1.6898360906862746], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 613.9444444444445, 167, 1136, 762.5, 1055.9, 1136.0, 1136.0, 0.08619822718979414, 57.34995522480977, 0.18160926403474748], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5f982dcd-18f8-4483-9c4c-fee13ec36356", 1, 0, 0.0, 415.0, 415, 415, 415.0, 415.0, 415.0, 415.0, 2.4096385542168677, 0.4353350903614458, 1.6613328313253013], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2a87189d-b66b-433d-a905-0bdb200bf724", 1, 0, 0.0, 395.0, 395, 395, 395.0, 395.0, 395.0, 395.0, 2.5316455696202533, 0.4573773734177215, 1.7454509493670884], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 297.70588235294116, 169, 904, 328.0, 466.39999999999964, 904.0, 904.0, 0.08491381248033246, 6.099531631643881, 0.1896951547304486], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 9, 2, 22.22222222222222, 703.2222222222222, 88, 1208, 792.0, 1208.0, 1208.0, 1208.0, 0.08462782562906684, 78.75059944709821, 0.16088102268025728], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/06511966-ab2a-4f27-b178-9fa7eb471cd4", 3, 0, 0.0, 1519.3333333333333, 346, 2355, 1857.0, 2355.0, 2355.0, 2355.0, 0.025209236664313805, 0.025283091849853785, 0.01616607950152936], "isController": false}, {"data": ["register", 23, 8, 34.78260869565217, 698.6521739130435, 98, 1331, 707.0, 1244.2, 1315.7999999999997, 1331.0, 0.08950461143324123, 0.027924587500486434, 0.04038196336148188], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/8f1feec1-ef60-45b8-be9e-e89ca25601d5", 3, 0, 0.0, 268.3333333333333, 190, 402, 213.0, 402.0, 402.0, 402.0, 0.052025527192008876, 0.03236353595831021, 0.03336272414331298], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 19, 0, 0.0, 240.57894736842104, 173, 523, 179.0, 355.0, 523.0, 523.0, 0.09657612231620039, 0.14967412706622074, 0.21720196259200147], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 108.23529411764704, 84, 251, 91.0, 251.0, 251.0, 251.0, 0.08458048081515682, 0.06566551000786101, 0.030065717789762778], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/07f48126-df59-41e6-85ad-bda29001caa3", 3, 0, 0.0, 309.6666666666667, 179, 543, 207.0, 543.0, 543.0, 543.0, 0.03766194636938837, 0.03139721505599076, 0.02415170388922366], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 16, 0, 0.0, 335.875, 170, 867, 257.0, 845.3000000000001, 867.0, 867.0, 0.09006067838205992, 13.590114591659257, 0.1996682178680386], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 12, 0, 0.0, 116.58333333333333, 83, 266, 90.0, 261.5, 266.0, 266.0, 0.06529475139023408, 0.04852471270309388, 0.03277490450642609], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 12, 0, 0.0, 114.25, 81, 251, 89.0, 251.0, 251.0, 251.0, 0.06523760077850203, 0.017456154895810115, 0.03720581919398944], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 12, 0, 0.0, 100.41666666666666, 80, 263, 86.0, 211.40000000000018, 263.0, 263.0, 0.0652954619653934, 0.017599167482859942, 0.03838658994449886], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b32ba3c0-4e4e-477c-be6e-45ee01663c5b", 3, 0, 0.0, 258.3333333333333, 182, 409, 184.0, 409.0, 409.0, 409.0, 0.04835823782581363, 0.03930680984734916, 0.031010979334913036], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 12, 0, 0.0, 128.91666666666666, 83, 268, 89.0, 262.6, 268.0, 268.0, 0.06523795544247643, 0.017583667677854974, 0.038416491339661414], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 90.0, 90, 90, 90.0, 90.0, 90.0, 90.0, 11.11111111111111, 3.2769097222222223, 6.868489583333334], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 820.6315789473682, 652, 1350, 702.0, 1126.0, 1249.8999999999999, 1350.0, 0.2548807426419954, 304.92597908301065, 0.5032899039278464], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 8, 34.78260869565217, 698.6521739130435, 98, 1331, 707.0, 1244.2, 1315.7999999999997, 1331.0, 0.09364058301441251, 0.02921497129712564, 0.04224799741470564], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 3, 0, 0.0, 87.66666666666667, 84, 90, 89.0, 90.0, 90.0, 90.0, 0.015753489397901634, 0.0042460576892781755, 0.009276712995053404], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 3, 0, 0.0, 84.66666666666667, 81, 90, 83.0, 90.0, 90.0, 90.0, 0.015754151218846168, 0.004246236070704631, 0.009261717806391985], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 154.82352941176472, 81, 741, 88.0, 360.19999999999965, 741.0, 741.0, 0.08686454751235265, 4.619733876726433, 0.05062774006550609], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 114.41176470588238, 81, 576, 85.0, 187.19999999999965, 576.0, 576.0, 0.08686365982146964, 1.5244352744380687, 0.050712050480560426], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 87.1764705882353, 83, 91, 86.0, 90.2, 91.0, 91.0, 0.08686055304625069, 0.0645516414728484, 0.0435999260407938], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 3, 0, 0.0, 84.33333333333333, 82, 87, 84.0, 87.0, 87.0, 87.0, 0.015754151218846168, 0.004215466244105322, 0.008984789366998204], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 95.17647058823528, 80, 255, 86.0, 122.19999999999987, 255.0, 255.0, 0.0868627721487295, 0.030916919590620862, 0.04910980029226768], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 3, 0, 0.0, 89.66666666666667, 86, 93, 90.0, 93.0, 93.0, 93.0, 0.015753489397901634, 0.011707427179495258, 0.007907513232931094], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 3, 0, 0.0, 150.66666666666666, 91, 269, 92.0, 269.0, 269.0, 269.0, 0.015956343444336295, 0.012559387515756889, 0.005671981458728917], "isController": false}, {"data": ["deleteAccount", 13, 1, 7.6923076923076925, 699.7692307692307, 88, 2355, 483.0, 2024.5999999999997, 2355.0, 2355.0, 0.08667417842879716, 0.016238386493496102, 0.05898948742224326], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=842b4d69-41f8-40cc-be3a-7c55d7a0f633", 1, 0, 0.0, 490.0, 490, 490, 490.0, 490.0, 490.0, 490.0, 2.0408163265306123, 0.3687021683673469, 1.407047193877551], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f0b560e3-73e0-473c-88e7-9ade5ea0a439", 1, 0, 0.0, 281.0, 281, 281, 281.0, 281.0, 281.0, 281.0, 3.558718861209964, 1.1364268238434163, 2.123415258007117], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1038.809523809524, 748, 2487, 969.0, 1402.2000000000003, 2383.9999999999986, 2487.0, 0.0902915125978158, 0.04673291179379138, 0.04153056878278442], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 3, 0, 0.0, 179.66666666666666, 177, 184, 178.0, 184.0, 184.0, 184.0, 0.015745965096444037, 0.024403170515680358, 0.035413044547959585], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cb54314e-1fd4-4190-99d1-f93e856d4403", 1, 0, 0.0, 397.0, 397, 397, 397.0, 397.0, 397.0, 397.0, 2.5188916876574305, 0.45507320528967254, 1.7366577455919394], "isController": false}, {"data": ["addBook", 64, 14, 21.875, 857.921875, 435, 2805, 705.5, 1436.5, 1605.0, 2805.0, 0.3059054083120235, 81.23735974356524, 1.114657768324451], "isController": true}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 144.36842105263156, 82, 361, 90.0, 338.2, 346.79999999999995, 361.0, 0.25554006375052113, 0.18990819190834632, 0.12352766753565232], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 501.8070175438595, 393, 704, 490.0, 658.0, 691.0999999999999, 704.0, 0.2554965373495596, 75.1244652642372, 0.1284967936865461], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 134.4385964912281, 81, 269, 89.0, 263.0, 266.1, 269.0, 0.2558715794009912, 0.45277275573691017, 0.12443754545087266], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 672.8771929824561, 561, 1024, 611.0, 874.4, 921.7999999999995, 1024.0, 0.255305425912157, 229.72427101482788, 0.1281513563660632], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 16, 0, 0.0, 89.56249999999999, 84, 93, 90.0, 93.0, 93.0, 93.0, 0.09449730387379884, 0.07059613033540636, 0.033590838486389434], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 185, 14, 7.5675675675675675, 152.827027027027, 83, 2288, 91.0, 239.40000000000003, 314.19999999999993, 1371.2399999999855, 0.7845132837181689, 1.6294387284523886, 0.37893018626889724], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 12, 0, 0.0, 119.91666666666667, 85, 267, 92.0, 264.6, 267.0, 267.0, 0.06846501437765301, 0.05302026992331919, 0.024337173079556348], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/941fdf51-92b7-4255-999f-9613c7297d86", 3, 0, 0.0, 668.6666666666667, 181, 1529, 296.0, 1529.0, 1529.0, 1529.0, 0.028775322283609576, 0.02885962498561234, 0.018452924771715777], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 89.17647058823529, 83, 98, 90.0, 96.4, 98.0, 98.0, 0.08952551477170995, 0.07265205349149507, 0.031823522829006266], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/72af6a81-9974-41a6-b1f9-b4af202360bb", 3, 0, 0.0, 336.0, 192, 622, 194.0, 622.0, 622.0, 622.0, 0.032574704656011116, 0.02715619095834781, 0.020889377660267546], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 12, 0, 0.0, 249.5, 173, 518, 180.5, 517.1, 518.0, 518.0, 0.06520534249106143, 0.10105554544268994, 0.1466483435126118], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5f982dcd-18f8-4483-9c4c-fee13ec36356", 3, 0, 0.0, 277.6666666666667, 192, 435, 206.0, 435.0, 435.0, 435.0, 0.018374584275030775, 0.025330847788006296, 0.011783180671162314], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f3b1d8c3-a60e-4852-b82f-d0ae8e9f74d3", 1, 0, 0.0, 244.0, 244, 244, 244.0, 244.0, 244.0, 244.0, 4.0983606557377055, 1.3087538422131149, 2.445408555327869], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 254.2941176470588, 169, 825, 179.0, 450.5999999999997, 825.0, 825.0, 0.0868224022226535, 6.236629509657716, 0.19395889246534764], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fdf08a5a-cf43-4d34-935c-99b4ff29cf86", 3, 0, 0.0, 302.3333333333333, 202, 483, 222.0, 483.0, 483.0, 483.0, 0.01882364752092562, 0.025949917724973962, 0.012071154171947747], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2a87189d-b66b-433d-a905-0bdb200bf724", 3, 0, 0.0, 282.0, 183, 448, 215.0, 448.0, 448.0, 448.0, 0.040920995198603226, 0.026308257004310345, 0.02624165382202095], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 19, 0, 0.0, 107.42105263157895, 85, 268, 91.0, 249.0, 268.0, 268.0, 0.10969850232676297, 0.09095119968302906, 0.038994389498966525], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b8181d64-5477-4afd-804a-90272dca4519", 3, 0, 0.0, 367.0, 191, 696, 214.0, 696.0, 696.0, 696.0, 0.04713053587419289, 0.030300393343597316, 0.03022368348703125], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 107.66666666666666, 86, 251, 91.0, 250.1, 251.0, 251.0, 0.0840438148421377, 0.0652488601557612, 0.029874949807166134], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=06511966-ab2a-4f27-b178-9fa7eb471cd4", 1, 0, 0.0, 478.0, 478, 478, 478.0, 478.0, 478.0, 478.0, 2.092050209205021, 0.377958289748954, 1.4423705543933054], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 16, 0, 0.0, 98.37499999999999, 81, 276, 87.0, 146.5000000000001, 276.0, 276.0, 0.09010531058174241, 0.06696302866475193, 0.045228642225601176], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 16, 0, 0.0, 118.4375, 82, 264, 88.0, 262.6, 264.0, 264.0, 0.09010784783037197, 0.04102810942471771, 0.0504436755554304], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 16, 0, 0.0, 210.625, 81, 782, 89.0, 756.8000000000001, 782.0, 782.0, 0.09011190772540648, 10.156608599632795, 0.05200794674386254], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 16, 0, 0.0, 184.99999999999997, 80, 632, 88.0, 616.6, 632.0, 632.0, 0.09010987773215964, 3.333163497333311, 0.052094773063904795], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 30.76923076923077, 0.5873715124816447], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 3.8461538461538463, 0.07342143906020558], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 3.8461538461538463, 0.07342143906020558], "isController": false}, {"data": ["401/Unauthorized", 16, 61.53846153846154, 1.1747430249632893], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1362, 26, "401/Unauthorized", 16, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 9, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 185, 14, "401/Unauthorized", 14, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
