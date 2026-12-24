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

    var data = {"OkPercent": 97.93893129770993, "KoPercent": 2.0610687022900764};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7938682322243966, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.20535714285714285, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=693348ac-a0db-493b-9060-596590047937"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/be0d89d5-7c75-4f03-954e-358b139444a9"], "isController": false}, {"data": [0.65625, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.65625, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4f54842e-69f0-4b05-9961-7e82cdcef151"], "isController": false}, {"data": [0.8125, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/48055aa4-562a-4916-8ce4-376b4f524e57"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=31b28006-02ab-466e-a492-31e6431c97c8"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/89815d1d-ef70-4fd8-a44a-b061ebc55a6d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3ecd07ec-19d2-4e14-a92c-6befc7ffda7f"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7352941176470589, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.5625, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2e82b53f-d2e9-4fc9-b4ba-ef9a001cc586"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d86af0bd-0183-47d7-9093-d7a5a29897ca"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/18c1e8d1-14d9-4c28-8ca7-21dfef529545"], "isController": false}, {"data": [0.8409090909090909, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a6d27d5a-6d02-4885-9869-019ffcecf089"], "isController": false}, {"data": [0.06818181818181818, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=48055aa4-562a-4916-8ce4-376b4f524e57"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/3b647239-576b-4c57-bcf9-670cf2f04fdc"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1b991dfb-745b-48aa-8f34-a430dfb05304"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=30e00d46-3786-4dfc-9063-f31a9aea19be"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4f54842e-69f0-4b05-9961-7e82cdcef151"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1f2aabbc-b243-4f5d-938a-9f693773ffdd"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.2692307692307692, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.3958333333333333, 500, 1500, "register"], "isController": true}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=89815d1d-ef70-4fd8-a44a-b061ebc55a6d"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=be0d89d5-7c75-4f03-954e-358b139444a9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/30e00d46-3786-4dfc-9063-f31a9aea19be"], "isController": false}, {"data": [0.3958333333333333, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6875, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.45454545454545453, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.32456140350877194, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/31b28006-02ab-466e-a492-31e6431c97c8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/693348ac-a0db-493b-9060-596590047937"], "isController": false}, {"data": [0.9910714285714286, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5535714285714286, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2e82b53f-d2e9-4fc9-b4ba-ef9a001cc586"], "isController": false}, {"data": [0.9441176470588235, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a6d27d5a-6d02-4885-9869-019ffcecf089"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/3ecd07ec-19d2-4e14-a92c-6befc7ffda7f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1b991dfb-745b-48aa-8f34-a430dfb05304"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d86af0bd-0183-47d7-9093-d7a5a29897ca"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/1f2aabbc-b243-4f5d-938a-9f693773ffdd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1310, 27, 2.0610687022900764, 330.03816793893094, 98, 1723, 117.0, 846.9000000000001, 1009.7000000000003, 1401.7200000000048, 5.173734804622397, 740.4186399347161, 3.781762405855799], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1545.7500000000005, 1219, 2069, 1527.5, 1862.9, 1924.3, 2069.0, 0.26546575017776725, 319.4449264117682, 1.3052930196729084], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=693348ac-a0db-493b-9060-596590047937", 1, 0, 0.0, 577.0, 577, 577, 577.0, 577.0, 577.0, 577.0, 1.7331022530329288, 0.3131092937608319, 1.1948927642980938], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/be0d89d5-7c75-4f03-954e-358b139444a9", 3, 0, 0.0, 609.3333333333334, 216, 1007, 605.0, 1007.0, 1007.0, 1007.0, 0.02299555419285605, 0.031701227866779084, 0.014746497968726045], "isController": false}, {"data": ["deleteBook", 16, 3, 18.75, 483.81249999999994, 104, 1092, 462.0, 868.7000000000003, 1092.0, 1092.0, 0.08286463026837783, 0.016745897877111754, 0.0555785780041018], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 3, 18.75, 483.81249999999994, 104, 1092, 462.0, 868.7000000000003, 1092.0, 1092.0, 0.0839132965863022, 0.016957820129226475, 0.056281934581718436], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 143.38888888888886, 100, 331, 107.5, 329.2, 331.0, 331.0, 0.12770395385630467, 0.055482490368993484, 0.07163947932260148], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 143.44444444444449, 100, 336, 108.0, 328.8, 336.0, 336.0, 0.1279054068457816, 0.09505470176722636, 0.06420251867063646], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 207.72222222222223, 100, 853, 108.5, 746.8000000000002, 853.0, 853.0, 0.1279081335360914, 4.209448902477154, 0.07409955782868838], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 232.44444444444446, 100, 956, 107.0, 905.6000000000001, 956.0, 956.0, 0.12771845176854577, 12.79963114645049, 0.0738649466065917], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4f54842e-69f0-4b05-9961-7e82cdcef151", 3, 0, 0.0, 292.0, 199, 459, 218.0, 459.0, 459.0, 459.0, 0.024312759336099582, 0.024383988123217064, 0.015591190069048237], "isController": false}, {"data": ["goToProfile", 16, 3, 18.75, 200.68750000000003, 100, 298, 210.0, 277.70000000000005, 298.0, 298.0, 0.08263267709215609, 0.1512847767368356, 0.053405604109426325], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/48055aa4-562a-4916-8ce4-376b4f524e57", 3, 0, 0.0, 521.6666666666666, 205, 930, 430.0, 930.0, 930.0, 930.0, 0.060073289413083965, 0.027181599050842026, 0.038523561244718556], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 18, 0, 0.0, 109.77777777777777, 103, 116, 108.5, 115.1, 116.0, 116.0, 0.0872109924610942, 0.06481207545204365, 0.04377583020019768], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 18, 0, 0.0, 130.72222222222223, 101, 332, 106.5, 316.70000000000005, 332.0, 332.0, 0.08712192713702827, 0.03058153583857275, 0.049280230703703166], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 703.5714285714286, 513, 803, 724.0, 803.0, 803.0, 803.0, 0.07407093879624142, 21.7793153927347, 0.042243582282231434], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=31b28006-02ab-466e-a492-31e6431c97c8", 1, 0, 0.0, 751.0, 751, 751, 751.0, 751.0, 751.0, 751.0, 1.3315579227696406, 0.2405646637816245, 0.9180467709720372], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 787.5714285714286, 688, 988, 748.0, 988.0, 988.0, 988.0, 0.07415332789542263, 66.72329478794796, 0.04221815445608534], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 193.0, 101, 317, 112.0, 317.0, 317.0, 317.0, 0.07445937177564327, 0.13175818521236876, 0.04122896855155248], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 129.5454545454546, 107, 321, 109.0, 280.20000000000016, 321.0, 321.0, 0.06669536588471403, 0.049565599060807985, 0.033477947328850594], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 168.63636363636363, 100, 345, 109.0, 342.0, 345.0, 345.0, 0.06669617467121818, 0.017846437363197052, 0.03803766211717912], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/89815d1d-ef70-4fd8-a44a-b061ebc55a6d", 3, 0, 0.0, 435.33333333333337, 199, 883, 224.0, 883.0, 883.0, 883.0, 0.031357136884354875, 0.02614115480495861, 0.02010858061919893], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 127.00000000000001, 106, 317, 107.0, 276.40000000000015, 317.0, 317.0, 0.06669657907182615, 0.017976812327953146, 0.0392102935558978], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 128.0, 99, 345, 107.0, 297.8000000000002, 345.0, 345.0, 0.06669657907182615, 0.017976812327953146, 0.03927542693389763], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 193.2857142857143, 101, 314, 111.0, 314.0, 314.0, 314.0, 0.07461731974587472, 0.05545291047520573, 0.04189937388074021], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3ecd07ec-19d2-4e14-a92c-6befc7ffda7f", 1, 0, 0.0, 810.0, 810, 810, 810.0, 810.0, 810.0, 810.0, 1.2345679012345678, 0.22304205246913578, 0.8511766975308641], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 18, 0, 0.0, 204.22222222222223, 102, 744, 111.5, 375.00000000000057, 744.0, 744.0, 0.08720676724513822, 4.381577032947201, 0.050851689146633336], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 620.0588235294117, 105, 988, 936.0, 984.8, 988.0, 988.0, 0.08156293780106319, 43.179919669502176, 0.043826960029362656], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 18, 0, 0.0, 191.77777777777777, 99, 795, 111.0, 371.10000000000065, 795.0, 795.0, 0.08720676724513822, 1.4467371799996123, 0.05093685200527116], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 502.1764705882352, 101, 953, 566.0, 800.1999999999998, 953.0, 953.0, 0.08156176384510941, 14.116032404009, 0.043905979376868125], "isController": false}, {"data": ["deleteBooks", 16, 3, 18.75, 479.5625000000001, 106, 1653, 417.0, 1062.9000000000005, 1653.0, 1653.0, 0.08434725765978533, 0.01704551819528499, 0.057026035955654426], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2e82b53f-d2e9-4fc9-b4ba-ef9a001cc586", 1, 0, 0.0, 196.0, 196, 196, 196.0, 196.0, 196.0, 196.0, 5.1020408163265305, 0.9217554209183673, 3.5176179846938775], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 299.909090909091, 214, 652, 221.0, 614.4000000000001, 652.0, 652.0, 0.06665091281454687, 0.10329589710613855, 0.149899465050685], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d86af0bd-0183-47d7-9093-d7a5a29897ca", 3, 0, 0.0, 527.3333333333334, 225, 916, 441.0, 916.0, 916.0, 916.0, 0.04480353649248047, 0.02880435695724249, 0.028731434534565926], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/18c1e8d1-14d9-4c28-8ca7-21dfef529545", 1, 0, 0.0, 334.0, 334, 334, 334.0, 334.0, 334.0, 334.0, 2.9940119760479043, 0.9560956212574849, 1.7864661302395208], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 374.1363636363636, 157, 769, 344.5, 690.6999999999999, 761.8, 769.0, 0.09521418864527521, 0.058486059236209094, 0.04305094662379143], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 107.47058823529413, 100, 116, 109.0, 115.2, 116.0, 116.0, 0.0816408857555864, 0.060672572324219964, 0.04097989773278458], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 157.6470588235294, 100, 340, 108.0, 332.0, 340.0, 340.0, 0.08164598301763554, 0.09398105513024935, 0.04253020301033542], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a6d27d5a-6d02-4885-9869-019ffcecf089", 3, 0, 0.0, 315.3333333333333, 207, 470, 269.0, 470.0, 470.0, 470.0, 0.07086000425160026, 0.03206230661123839, 0.04544082303894938], "isController": false}, {"data": ["login", 22, 0, 0.0, 2066.0454545454545, 1161, 2796, 1990.5, 2777.6, 2794.05, 2796.0, 0.09220916391436283, 35.22442043789923, 0.18777466280785288], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 18, 0, 0.0, 113.16666666666667, 105, 133, 111.0, 121.30000000000001, 133.0, 133.0, 0.08883098424730546, 0.07191492767677365, 0.031576638931659365], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=48055aa4-562a-4916-8ce4-376b4f524e57", 1, 0, 0.0, 207.0, 207, 207, 207.0, 207.0, 207.0, 207.0, 4.830917874396135, 0.8727732487922706, 3.330691425120773], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3b647239-576b-4c57-bcf9-670cf2f04fdc", 1, 0, 0.0, 452.0, 452, 452, 452.0, 452.0, 452.0, 452.0, 2.2123893805309733, 0.7064954369469026, 1.3200878042035398], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1b991dfb-745b-48aa-8f34-a430dfb05304", 1, 0, 0.0, 669.0, 669, 669, 669.0, 669.0, 669.0, 669.0, 1.4947683109118086, 0.2700509155455904, 1.030572683109118], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=30e00d46-3786-4dfc-9063-f31a9aea19be", 1, 0, 0.0, 414.0, 414, 414, 414.0, 414.0, 414.0, 414.0, 2.4154589371980677, 0.4363866243961353, 1.6653457125603865], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 744.7058823529413, 217, 1094, 1046.0, 1093.2, 1094.0, 1094.0, 0.08151600590751289, 57.41759784468084, 0.17106279939150698], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4f54842e-69f0-4b05-9961-7e82cdcef151", 1, 0, 0.0, 1653.0, 1653, 1653, 1653.0, 1653.0, 1653.0, 1653.0, 0.604960677555959, 0.10929465366001209, 0.4170920296430732], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1f2aabbc-b243-4f5d-938a-9f693773ffdd", 1, 0, 0.0, 413.0, 413, 413, 413.0, 413.0, 413.0, 413.0, 2.4213075060532687, 0.4374432506053269, 1.6693780266343827], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 404.27777777777777, 210, 1284, 222.0, 1243.5, 1284.0, 1284.0, 0.12760436974075046, 17.137920385506977, 0.28335757668668166], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 6, 46.15384615384615, 592.923076923077, 100, 1303, 835.0, 1223.8, 1303.0, 1303.0, 0.13034410844629823, 83.9821033779177, 0.19812069488449505], "isController": false}, {"data": ["register", 24, 8, 33.333333333333336, 719.1249999999999, 209, 1723, 666.5, 1305.0, 1624.75, 1723.0, 0.09923793535475493, 0.03101185479836092, 0.04477336536513358], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 18, 0, 0.0, 364.83333333333326, 212, 910, 419.0, 490.60000000000065, 910.0, 910.0, 0.08707767328456983, 5.91496543953665, 0.1946019703742405], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 19, 0, 0.0, 123.57894736842103, 107, 331, 112.0, 117.0, 331.0, 331.0, 0.10673917440057526, 0.08286879262544662, 0.037942440900204495], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=89815d1d-ef70-4fd8-a44a-b061ebc55a6d", 1, 0, 0.0, 420.0, 420, 420, 420.0, 420.0, 420.0, 420.0, 2.3809523809523814, 0.43015252976190477, 1.6415550595238095], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 17, 0, 0.0, 365.6470588235294, 210, 1079, 228.0, 654.1999999999996, 1079.0, 1079.0, 0.10449385022957915, 7.506005515123949, 0.23343642816969803], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 3, 0, 0.0, 111.0, 101, 117, 115.0, 117.0, 117.0, 117.0, 0.027816411682892908, 0.020672157510431156, 0.013962534770514604], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 3, 0, 0.0, 103.66666666666667, 98, 107, 106.0, 107.0, 107.0, 107.0, 0.027819249065736885, 0.007443822503917878, 0.01586566548280307], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=be0d89d5-7c75-4f03-954e-358b139444a9", 1, 0, 0.0, 511.0, 511, 511, 511.0, 511.0, 511.0, 511.0, 1.9569471624266144, 0.35355002446183953, 1.349223336594912], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 3, 0, 0.0, 105.33333333333333, 99, 109, 108.0, 109.0, 109.0, 109.0, 0.027818991097922848, 0.007498087444362017, 0.0163545240634273], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 3, 0, 0.0, 106.33333333333333, 99, 112, 108.0, 112.0, 112.0, 112.0, 0.027818991097922848, 0.007498087444362017, 0.016381691046921363], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, 100.0, 108.0, 106, 111, 107.0, 111.0, 111.0, 111.0, 0.047703095930925914, 0.014068686495253542, 0.029488339574488383], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 1011.8392857142853, 797, 1490, 908.0, 1375.2000000000003, 1451.6, 1490.0, 0.2511267068768358, 300.4348471938833, 0.49587714971187696], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/30e00d46-3786-4dfc-9063-f31a9aea19be", 3, 0, 0.0, 278.6666666666667, 199, 427, 210.0, 427.0, 427.0, 427.0, 0.02477618843117175, 0.029720134885699183, 0.01588837604472928], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, 33.333333333333336, 719.1249999999999, 209, 1723, 666.5, 1305.0, 1624.75, 1723.0, 0.09973238476754043, 0.031166370239856384, 0.04499644703379266], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 10, 0, 0.0, 152.2, 99, 340, 107.5, 337.9, 340.0, 340.0, 0.04806929669812001, 0.01295617762566516, 0.028306431551724968], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 10, 0, 0.0, 128.79999999999998, 99, 335, 105.5, 313.1000000000001, 335.0, 335.0, 0.04806883457110582, 0.012956053067993367, 0.02825921719902901], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 19, 0, 0.0, 150.78947368421055, 103, 714, 108.0, 324.0, 714.0, 714.0, 0.10197181284415487, 4.855217845671028, 0.05948705159237037], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 19, 0, 0.0, 172.5789473684211, 99, 745, 107.0, 318.0, 745.0, 745.0, 0.10197236012344023, 1.6041044713538173, 0.05958695324030592], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 10, 0, 0.0, 109.4, 100, 121, 108.5, 120.5, 121.0, 121.0, 0.04806929669812001, 0.012862292280551644, 0.02741452077314657], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 19, 0, 0.0, 134.1578947368421, 101, 367, 108.0, 316.0, 367.0, 367.0, 0.10197071830320725, 0.0757809732702546, 0.05118452071078958], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 10, 0, 0.0, 109.8, 99, 126, 108.0, 125.0, 126.0, 126.0, 0.04806767929244376, 0.03572217181791963, 0.024127721832339934], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 19, 0, 0.0, 151.47368421052633, 101, 324, 108.0, 320.0, 324.0, 324.0, 0.10196907653584213, 0.03534536657883015, 0.05770351216383748], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 10, 0, 0.0, 112.0, 104, 117, 113.0, 116.9, 117.0, 117.0, 0.048139643477800406, 0.0378911646905343, 0.01711213889249936], "isController": false}, {"data": ["deleteAccount", 16, 3, 18.75, 432.8125, 102, 883, 461.5, 688.4000000000002, 883.0, 883.0, 0.08333941016532455, 0.016414567663787984, 0.05671088158771994], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1107.5454545454547, 774, 1665, 1100.0, 1574.1, 1657.35, 1665.0, 0.09322902982481418, 0.0482533064522964, 0.04288171196043699], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 10, 0, 0.0, 264.59999999999997, 206, 447, 226.5, 445.9, 447.0, 447.0, 0.04804412372322741, 0.0744590081530878, 0.10805236028768822], "isController": false}, {"data": ["addBook", 57, 7, 12.280701754385966, 1048.6315789473683, 507, 2116, 899.0, 1626.2, 1744.1999999999996, 2116.0, 0.27726162796353765, 88.38828321089639, 1.0075197716118143], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/31b28006-02ab-466e-a492-31e6431c97c8", 3, 0, 0.0, 296.0, 201, 464, 223.0, 464.0, 464.0, 464.0, 0.018671114541064005, 0.02573963869837437, 0.011973338426398467], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/693348ac-a0db-493b-9060-596590047937", 3, 0, 0.0, 332.3333333333333, 233, 466, 298.0, 466.0, 466.0, 466.0, 0.04199151771342189, 0.02699649983203393, 0.026928154262838906], "isController": false}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 183.4642857142857, 103, 555, 113.5, 433.8, 446.09999999999997, 555.0, 0.25191976355530765, 0.18721771490780187, 0.12177762007800515], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 626.6785714285716, 488, 901, 562.0, 807.5000000000001, 839.75, 901.0, 0.2517951646335706, 74.03613878859548, 0.12663526346317272], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 164.91071428571428, 99, 454, 111.0, 325.90000000000003, 340.45, 454.0, 0.2520762530665526, 0.44605680718417323, 0.12259177151088205], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 818.2499999999999, 687, 1237, 751.0, 979.2, 1041.75, 1237.0, 0.25163337017964826, 226.42014881193103, 0.12630815651595625], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 17, 0, 0.0, 123.0, 107, 305, 110.0, 155.39999999999986, 305.0, 305.0, 0.09676244251172533, 0.07228834816549794, 0.03439602448658986], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2e82b53f-d2e9-4fc9-b4ba-ef9a001cc586", 3, 0, 0.0, 288.6666666666667, 191, 457, 218.0, 457.0, 457.0, 457.0, 0.05947542673618684, 0.02760805941595131, 0.038140166233817725], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 170, 7, 4.117647058823529, 176.2764705882353, 101, 1483, 114.0, 298.00000000000006, 365.44999999999953, 1143.6199999999963, 0.7242240152683462, 1.6028323882032427, 0.3469102926078029], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 3, 0, 0.0, 109.66666666666667, 100, 120, 109.0, 120.0, 120.0, 120.0, 0.0303905181583346, 0.023534844628475916, 0.010802879501595503], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a6d27d5a-6d02-4885-9869-019ffcecf089", 1, 0, 0.0, 219.0, 219, 219, 219.0, 219.0, 219.0, 219.0, 4.5662100456621, 0.8249500570776256, 3.148187785388128], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3ecd07ec-19d2-4e14-a92c-6befc7ffda7f", 3, 0, 0.0, 317.6666666666667, 205, 509, 239.0, 509.0, 509.0, 509.0, 0.024792568840699483, 0.024865203319724968, 0.015898880408912103], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 123.61111111111111, 103, 344, 110.5, 139.70000000000033, 344.0, 344.0, 0.12326403155559208, 0.10003165060810257, 0.04381651121702687], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 3, 0, 0.0, 218.0, 201, 230, 223.0, 230.0, 230.0, 230.0, 0.027788584449508144, 0.043066878438837324, 0.062497177721891846], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1b991dfb-745b-48aa-8f34-a430dfb05304", 3, 0, 0.0, 294.0, 204, 468, 210.0, 468.0, 468.0, 468.0, 0.03135484275546358, 0.026139242284095778, 0.020107109449304446], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 19, 0, 0.0, 322.5263157894737, 211, 1113, 222.0, 640.0, 1113.0, 1113.0, 0.10190946148895087, 6.566424268531431, 0.22782442575359366], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d86af0bd-0183-47d7-9093-d7a5a29897ca", 1, 0, 0.0, 509.0, 509, 509, 509.0, 509.0, 509.0, 509.0, 1.9646365422396854, 0.35493921905697445, 1.3545248035363457], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 200.63636363636363, 108, 440, 118.0, 420.00000000000006, 440.0, 440.0, 0.06685467010259154, 0.05542931144248067, 0.023764746013030583], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 111.76470588235293, 106, 118, 111.0, 116.4, 118.0, 118.0, 0.08284721511523073, 0.06431985939121918, 0.029449595997992174], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1f2aabbc-b243-4f5d-938a-9f693773ffdd", 3, 0, 0.0, 324.3333333333333, 218, 531, 224.0, 531.0, 531.0, 531.0, 0.018772292096865026, 0.025879120127025843, 0.012038221168888055], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 17, 0, 0.0, 120.58823529411765, 101, 328, 108.0, 157.59999999999985, 328.0, 328.0, 0.10469785430985638, 0.07780768274394599, 0.05255341515162713], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 17, 0, 0.0, 130.58823529411762, 99, 329, 107.0, 318.59999999999997, 329.0, 329.0, 0.10470043358297201, 0.037265848258277494, 0.059194718940924325], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 17, 0, 0.0, 226.11764705882354, 99, 750, 109.0, 505.19999999999976, 750.0, 750.0, 0.10456583649593731, 5.561144920945152, 0.06094467929042854], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 17, 0, 0.0, 235.76470588235293, 105, 750, 113.0, 436.39999999999975, 750.0, 750.0, 0.1045626207083195, 1.8350475644597803, 0.06104491694960082], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 29.62962962962963, 0.6106870229007634], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 3, 11.11111111111111, 0.22900763358778625], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 3, 11.11111111111111, 0.22900763358778625], "isController": false}, {"data": ["401/Unauthorized", 13, 48.148148148148145, 0.9923664122137404], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1310, 27, "401/Unauthorized", 13, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 6, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 170, 7, "401/Unauthorized", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
